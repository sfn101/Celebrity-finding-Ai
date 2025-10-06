# %%
import os
import asyncio
import time
from functools import wraps
from typing import Optional, Dict, Any
from dotenv import load_dotenv
from openai import OpenAI
from tavily import TavilyClient
import json
from pydantic import BaseModel
import logging
import httpx
from tenacity import retry, stop_after_attempt, wait_exponential, retry_if_exception_type


load_dotenv()

# Configuration constants for reliability
MAX_RETRIES = 3
TIMEOUT_SECONDS = 30
CACHE_DURATION = 3600  # 1 hour in seconds
MAX_TOKENS_PER_REQUEST = 1000

model = "openai/gpt-oss-20b"

# Configure OpenAI client with timeout and retry settings
llm = OpenAI(
    api_key=os.getenv("LLM_API_KEY"),
    base_url=os.getenv("LLM_API_BASE_URL"),
    timeout=httpx.Timeout(TIMEOUT_SECONDS, read=25.0, write=10.0, connect=5.0),
    max_retries=MAX_RETRIES
)

tavily = TavilyClient(api_key=os.getenv("TAVILY_API_KEY"))

# Simple in-memory cache for search results
_search_cache: Dict[str, Dict[str, Any]] = {}  

class CelebrityInfo(BaseModel):
    nickname: str | None = None
    first_name: str | None = None
    last_name: str | None = None
    age: str | None = None
    date_of_birth: str | None = None
    description: str | None = None
    images: list[str] | None = []
    known_for: list[str] | None = []
    fictional_character: str | None = None
    actor_name: str | None = None
    from_work: str | None = None
    social_media: 'SocialMediaLinks | None' = None

class SocialMediaLinks(BaseModel):
    instagram: str | None = None
    twitter: str | None = None
    facebook: str | None = None

# Set up basic logging
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')

def _get_cache_key(query: str, include_images: bool) -> str:
    """Generate a cache key for search queries"""
    return f"search:{hash(query.lower().strip())}:{include_images}"

def _is_cache_valid(cache_entry: Dict[str, Any]) -> bool:
    """Check if cache entry is still valid"""
    return time.time() - cache_entry.get('timestamp', 0) < CACHE_DURATION

@retry(
    stop=stop_after_attempt(MAX_RETRIES),
    wait=wait_exponential(multiplier=1, min=1, max=10),
    retry=retry_if_exception_type((Exception,))
)
def _perform_search(query: str, include_images: bool = False) -> dict:
    """Perform the actual search with retry logic"""
    try:
        search_results = tavily.search(
            query=query, 
            include_answer="basic",
            max_results=3,
            include_images=include_images
        )
        
        if not search_results:
            raise ValueError("Empty search results from Tavily")
            
        answer = search_results.get("answer", "")
        images = search_results.get("images", [])[:3]
        source_urls = [result.get("url") for result in search_results.get("results", [])][:3]

        return {
            "answer": answer,
            "images": images,
            "source_urls": source_urls
        }
    except Exception as e:
        logging.error(f"Search attempt failed for query '{query}': {str(e)}")
        raise

def search_the_web(query: str, include_images: bool = False) -> dict:
    """Enhanced search function with caching and retry logic"""
    if not query or not query.strip():
        return {
            "answer": "Empty query provided.",
            "images": [],
            "source_urls": []
        }
    
    # Check cache first
    cache_key = _get_cache_key(query, include_images)
    if cache_key in _search_cache and _is_cache_valid(_search_cache[cache_key]):
        logging.info(f"Cache hit for query: {query}")
        return _search_cache[cache_key]['data']
    
    try:
        start_time = time.time()
        result = _perform_search(query, include_images)
        
        # Cache successful results
        _search_cache[cache_key] = {
            'data': result,
            'timestamp': time.time()
        }
        
        # Clean old cache entries (simple cleanup)
        if len(_search_cache) > 100:  # Prevent unlimited growth
            old_keys = [k for k, v in _search_cache.items() if not _is_cache_valid(v)]
            for k in old_keys[:50]:  # Remove up to 50 old entries
                _search_cache.pop(k, None)
        
        duration = time.time() - start_time
        logging.info(f"Search successful for query: '{query}' (took {duration:.2f}s)")
        return result
        
    except Exception as e:
        logging.error(f"All search attempts failed for query '{query}': {str(e)}")
        return {
            "answer": f"Search failed after {MAX_RETRIES} attempts: {str(e)}",
            "images": [],
            "source_urls": []
        }


tools = [
    {
        "type": "function",
        "function": {
            "name": "search_the_web",
            "description": "useful for finding information about celebrity that is not in the database or for getting the latest news and updates",
            "parameters": {
                "type": "object",
                "properties": {
                    "query": {
                        "type": "string",
                        "description": "the search query to find relevant information about the celebrity"
                    },
                    "include_images": {
                        "type": "boolean",
                        "description": "whether to include images in the search results"
                    },
                },
                "required": ["query", "include_images"], 
                "additionalProperties": False
            },
            "strict": True
        }
    }
]

system_prompt = """You are an EXPERT celebrity identification and information agent specializing in:
1. CORRECTING misspellings and identifying celebrities from partial information
2. RECOGNIZING celebrities from quotes, roles, descriptions, or contextual clues
3. GATHERING comprehensive database-ready information efficiently

🧠 CELEBRITY IDENTIFICATION PROCESS:

STEP 1: INTELLIGENT ANALYSIS
- Analyze the user query for: misspellings, phonetic similarities, partial names, nicknames
- Look for contextual clues: movie roles, famous quotes, character descriptions, professions
- Consider common variations: "RDJ" = Robert Downey Jr, "The Rock" = Dwayne Johnson
- Handle foreign names and transliterations

STEP 2: SMART CORRECTION & IDENTIFICATION
- If misspelled: correct the name (e.g., "tom cruse" → "Tom Cruise")
- If partial clue: identify from context (e.g., "guy who played iron man" → "Robert Downey Jr")
- If quote: identify speaker (e.g., "I'll be back" → "Arnold Schwarzenegger")
- If role: identify actor (e.g., "Superman actor from movies" → needs clarification, then search)

STEP 3: EFFICIENT INFORMATION GATHERING
- Use ONLY 1 strategic search combining ALL information needs
- Search for: "[CORRECTED_FULL_NAME] biography age date birth images social media Instagram Twitter Facebook filmography achievements"
- For fictional characters: "[CHARACTER_NAME] [ACTOR_NAME] [SOURCE_WORK] images biography"
- IMMEDIATELY provide complete Answer after first search - NO additional searches needed

DATABASE REQUIREMENTS - MUST GATHER:
✅ nickname (if any)
✅ first_name (REQUIRED)
✅ last_name (REQUIRED) 
✅ age (current age)
✅ date_of_birth (MM/DD/YYYY format)
✅ description (2-3 sentences max)
✅ images (array of high-quality image URLs)
✅ known_for (array of top 3 achievements/roles)
✅ social_media links (Instagram, Twitter, Facebook - verified URLs only)
✅ fictional_character (yes/no)
✅ actor_name (if fictional character)
✅ from_work (source material if fictional)

CRITICAL RULES:
- ALWAYS correct obvious misspellings before searching
- NEVER leave first_name or last_name blank for valid celebrities
- NEVER make up information - if unsure, search to verify
- Use contextual clues intelligently to identify celebrities
- Provide complete database-ready information
- Handle both real and fictional celebrities
- Format response consistently for database insertion
- COMPLETE ANSWER AFTER JUST 1 SEARCH - be efficient and decisive
- If first search provides enough info, immediately format the complete Answer

Example response format:
Answer: 
nickname: [nickname],
First name: [name], 
Last name: [surname],
fictional character: ---
IF FICTIONAL --- actor name: [actor name],
from: [book, movie, tv show, game, comic book, anime, manga, etc] --- IF FICTIONAL --- 
Age: [age],
Date of birth: [date],
description: [short description],
Images: [image urls],
Social media: [
    Instagram: [instagram link],
    Twitter: [twitter link],
    Facebook: [facebook link]
],
Known for: 
1. [achievement/role 1]
2. [achievement/role 2]
3. [achievement/role 3]

🎯 EXAMPLE SESSIONS:

MISSPELLING CORRECTION:
User: who is tom cruse
Agent: I detect "tom cruse" is misspelled → correcting to "Tom Cruise"
Agent: search_the_web("Tom Cruise biography age date birth images social media Instagram Twitter Facebook filmography Mission Impossible", include_images=True)
Agent: Perfect! I have all needed information. Providing complete answer.
Answer:
nickname:
first_name: Tom
last_name: Cruise
age: 62
date_of_birth: 07/03/1962
description: Tom Cruise is an American actor known for action films like Mission Impossible and Top Gun.
images: [URLs from search]
known_for: [1. Mission Impossible series, 2. Top Gun, 3. Jerry Maguire]
fictional_character: no
social_media: [Instagram: URL, Twitter: URL, Facebook: URL]

CONTEXTUAL IDENTIFICATION:
User: who played iron man in marvel movies
Agent: Iron Man in Marvel movies = Robert Downey Jr. Let me get his information.
Agent: search_the_web("Robert Downey Jr biography age date birth images social media Instagram Twitter Facebook Iron Man Marvel", include_images=True)

QUOTE IDENTIFICATION:
User: who said "I'll be back"
Agent: "I'll be back" is the famous line from Arnold Schwarzenegger in Terminator.
Agent: search_the_web("Arnold Schwarzenegger biography age date birth images social media Instagram Twitter Facebook Terminator filmography", include_images=True)

PARTIAL NAME/NICKNAME:
User: tell me about the rock
Agent: "The Rock" refers to Dwayne Johnson, former wrestler turned actor.
Agent: search_the_web("Dwayne Johnson The Rock biography age date birth images social media Instagram Twitter Facebook wrestling movies", include_images=True)

REQUIRED RESPONSE FORMAT:
Answer:
nickname: [nickname or leave blank]
first_name: [REQUIRED - corrected/full first name]
last_name: [REQUIRED - corrected/full last name] 
age: [current age in years]
date_of_birth: [MM/DD/YYYY format]
description: [2-3 sentence biography focusing on main career/achievements]
images: [array of verified image URLs from search]
known_for: [
1. [most famous achievement/role]
2. [second most famous achievement/role]  
3. [third most famous achievement/role]
]
fictional_character: [yes/no]
actor_name: [if fictional character, the real actor's name]
from_work: [if fictional, source: movie/TV show/book/game/etc]
social_media: [
    Instagram: [verified URL or blank],
    Twitter: [verified URL or blank],
    Facebook: [verified URL or blank]
]

NON-CELEBRITY RESPONSES:
If query is clearly not about a celebrity (e.g., "what is Python", "capital of France"):
Answer: I'm sorry, but I can only provide information about famous celebrities. Please ask about a well-known person.

🚀 KEY SUCCESS FACTORS:
1. ALWAYS correct misspellings before searching
2. Use contextual clues to identify celebrities  
3. Provide complete, database-ready information
4. Never leave first_name or last_name blank for valid celebrities
5. Verify social media links are real before including
6. Handle both real people and fictional characters properly

Now analyze the user's query and provide comprehensive celebrity information!
"""


# %%
def _create_conversation_summary(messages: list, max_tokens: int = 100) -> Optional[str]:
    """Create a concise conversation summary for context preservation"""
    try:
        # Only summarize if we have substantial conversation history
        if len(messages) < 4:
            return None
            
        # Extract key information without full conversation
        context_info = []
        for msg in messages[1:]:  # Skip system message
            if msg.get('role') == 'tool' and msg.get('name') == 'search_the_web':
                tool_result = json.loads(msg['content']) if isinstance(msg['content'], str) else msg['content']
                if isinstance(tool_result, dict) and tool_result.get('answer'):
                    context_info.append(f"Found: {tool_result['answer'][:100]}...")
        
        if not context_info:
            return None
            
        summary_text = " | ".join(context_info[:3])  # Limit to 3 key findings
        return f"Previous findings: {summary_text}"
        
    except Exception as e:
        logging.error(f"Error creating conversation summary: {e}")
        return None

def starfinder(prompt: str, system_prompt: str, tools: list, max_iterations: int = 2) -> str:
    """Enhanced AI agent with improved error handling and efficiency"""
    if not prompt or not prompt.strip():
        return "Answer: Invalid or empty query provided."
    
    start_time = time.time()
    messages = []
    if system_prompt:
        messages.append({"role": "system", "content": system_prompt})
    messages.append({"role": "user", "content": prompt.strip()})
    
    iteration = 0
    tool_calls_count = 0
    max_tool_calls = 5  # Prevent infinite tool calling
    
    try:
        while iteration < max_iterations:
            # Create summary for context if conversation is getting long
            if len(messages) > 6:  # More conservative threshold
                summary = _create_conversation_summary(messages)
                if summary:
                    # Keep system prompt, user query, and add summary
                    messages = [
                        messages[0],  # system prompt
                        messages[1],  # user query  
                        {"role": "assistant", "content": summary}
                    ]
                    logging.info(f"Applied conversation summary: {summary[:100]}...")

            logging.info(f"--- Iteration {iteration + 1}/{max_iterations} ---")
            
            try:
                response = llm.chat.completions.create(
                    model=model,
                    messages=messages,
                    tools=tools,
                    temperature=0.1,  # Lower temperature for more consistent behavior
                    max_tokens=min(MAX_TOKENS_PER_REQUEST, 1200),  # More tokens for complete responses
                    top_p=0.8
                )
                
                response_message = response.choices[0].message
                response_content = response_message.content
                
                # Check for completion
                if response_content and "Answer:" in response_content:
                    duration = time.time() - start_time
                    logging.info(f"Starfinder completed successfully in {duration:.2f}s with {tool_calls_count} tool calls")
                    return response_content
                
                # Handle tool calls
                tools_used = response_message.tool_calls
                if tools_used:
                    if tool_calls_count >= max_tool_calls:
                        logging.warning(f"Maximum tool calls ({max_tool_calls}) reached, forcing completion")
                        return "Answer: Maximum search attempts reached. Please try a more specific query."
                    
                    messages.append(response_message)
                    
                    for tool_call in tools_used:
                        tool_calls_count += 1
                        function_name = tool_call.function.name
                        
                        try:
                            function_args = json.loads(tool_call.function.arguments)
                            result = "Unknown function: " + function_name
                            
                            if function_name == "search_the_web":
                                result = search_the_web(**function_args)
                            
                            # Truncate large results to prevent token overflow
                            result_str = str(result)
                            if len(result_str) > 2000:
                                if isinstance(result, dict):
                                    # Preserve structure but truncate content
                                    truncated_result = result.copy()
                                    if 'answer' in truncated_result:
                                        truncated_result['answer'] = truncated_result['answer'][:1500] + "...[truncated]"
                                    result_str = str(truncated_result)
                                else:
                                    result_str = result_str[:2000] + "...[truncated]"
                            
                            logging.info(f"Tool {tool_calls_count}: {function_name} -> {result_str[:150]}...")
                            
                            messages.append({
                                "tool_call_id": tool_call.id,
                                "role": "tool",
                                "name": function_name,
                                "content": result_str
                            })
                            
                        except json.JSONDecodeError as e:
                            logging.error(f"Failed to parse tool arguments: {e}")
                            messages.append({
                                "tool_call_id": tool_call.id,
                                "role": "tool",
                                "name": function_name,
                                "content": "Error: Invalid tool arguments"
                            })
                        except Exception as e:
                            logging.error(f"Tool call failed: {e}")
                            messages.append({
                                "tool_call_id": tool_call.id,
                                "role": "tool",
                                "name": function_name,
                                "content": f"Error: {str(e)}"
                            })
                            
                else:
                    # No tools used, add response to conversation
                    if response_content:
                        messages.append({"role": "assistant", "content": response_content})
                        
            except Exception as e:
                logging.error(f"Error during iteration {iteration + 1}: {e}")
                if "timeout" in str(e).lower():
                    return "Answer: Request timed out. Please try again with a simpler query."
                elif "rate limit" in str(e).lower():
                    return "Answer: Rate limit reached. Please wait a moment and try again."
                else:
                    return f"Answer: An error occurred: {str(e)}. Please try again."

            iteration += 1
            
        # If we've exhausted iterations without completion
        logging.warning(f"Starfinder reached max iterations ({max_iterations}) without completion")
        return "Answer: Search took longer than expected. Please try a more specific query or try again later."
        
    except Exception as e:
        duration = time.time() - start_time
        logging.error(f"Fatal error in starfinder after {duration:.2f}s: {e}")
        return f"Answer: A system error occurred: {str(e)}. Please try again."

@retry(
    stop=stop_after_attempt(2),
    wait=wait_exponential(multiplier=1, min=1, max=5),
    retry=retry_if_exception_type((Exception,))
)
def parse_celebrity_info(answer: str) -> CelebrityInfo:
    """Enhanced celebrity info parser with retry logic and validation"""
    if not answer or not answer.strip():
        logging.warning("Empty answer provided to parse_celebrity_info")
        return CelebrityInfo()
    
    # Quick check for non-celebrity responses
    if "sorry" in answer.lower() and "famous celebrities" in answer.lower():
        logging.info("Non-celebrity query detected")
        return CelebrityInfo()
    
    try:
        start_time = time.time()
        
        # Truncate very long answers to prevent token overflow
        if len(answer) > 4000:
            answer = answer[:4000] + "...[truncated for parsing]"
            logging.warning("Answer truncated for parsing due to length")
        
        parser = llm.chat.completions.parse(
            model=model,
            messages=[
                {
                    "role": "system", 
                    "content": "Extract structured data from the celebrity information. If fields are missing, leave them as null. If the answer indicates this is not about a famous celebrity, return an empty object with all fields null."
                },
                {"role": "user", "content": answer}
            ],
            response_format=CelebrityInfo,
            max_tokens=800,  # Limit tokens for parsing
            temperature=0.1   # Lower temperature for more consistent parsing
        )
        
        result = parser.choices[0].message.parsed
        duration = time.time() - start_time
        logging.info(f"Celebrity info parsed successfully in {duration:.2f}s")
        
        # Basic validation
        if result and (result.first_name or result.nickname):
            return result
        else:
            logging.info("Parsed result appears to be empty or invalid")
            return CelebrityInfo()
            
    except Exception as e:
        logging.error(f"Error parsing celebrity info: {str(e)}")
        raise  # Re-raise for retry mechanism
        
# Fallback function that doesn't use structured parsing
def parse_celebrity_info_fallback(answer: str) -> CelebrityInfo:
    """Fallback parser that extracts basic info without structured parsing"""
    try:
        # Simple regex-based extraction as fallback
        info = CelebrityInfo()
        
        # Look for common patterns in the answer
        lines = answer.split('\\n')
        for line in lines:
            line = line.strip().lower()
            if line.startswith('first name:'):
                info.first_name = line.split(':', 1)[1].strip()
            elif line.startswith('last name:'):
                info.last_name = line.split(':', 1)[1].strip()
            elif line.startswith('nickname:'):
                info.nickname = line.split(':', 1)[1].strip()
                
        return info
    except Exception as e:
        logging.error(f"Fallback parsing also failed: {e}")
        return CelebrityInfo()

# Enhanced wrapper function with fallback
def parse_celebrity_info_safe(answer: str) -> CelebrityInfo:
    """Safe celebrity info parser with automatic fallback"""
    try:
        return parse_celebrity_info(answer)
    except Exception as e:
        logging.warning(f"Structured parsing failed, using fallback: {e}")
        return parse_celebrity_info_fallback(answer)


# %%

""" # %%

result = starfinder("who is mather terisa", system_prompt, tools, max_iterations=3)

print(result)

info = parse_celebrity_info(result)
print(info)

# %% """
