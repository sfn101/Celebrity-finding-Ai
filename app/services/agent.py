# %%
import os
from dotenv import load_dotenv
from openai import OpenAI
from tavily import TavilyClient
import json
from pydantic import BaseModel
import logging


load_dotenv()

model = "moonshotai/kimi-k2-instruct"

llm = OpenAI(
api_key=os.getenv("LLM_API_KEY"),
base_url=os.getenv("LLM_API_BASE_URL")
)

tavily = TavilyClient(api_key=os.getenv("TAVILY_API_KEY"))  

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

def search_the_web(query: str, include_images: bool = False) -> dict:
    try:
        search_results = tavily.search(
            query=query, 
            include_answer="basic",
            max_results=3,
            include_images=include_images
        )
        answer = search_results.get("answer", "")
        images = search_results.get("images", [])[:3]
        source_urls = [result.get("url") for result in search_results.get("results", [])][:3]

        logging.info(f"Search successful for query: {query}")
        return {
            "answer": answer,
            "images": images,
            "source_urls": source_urls
        }
    except Exception as e:
        logging.error(f"Error occurred while searching: {e}")
        return {
            "answer": "An error occurred while searching.",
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

system_prompt = """You are an agent specializing in finding information about famous celebrities.

Your task:
1. Look at the user message to extract clues like name, last name, role in a movie, or famous quotes
2. Use the search_the_web tool to find: nickname, first name, last name, age, date of birth, face image, short description, top three things they're known for, and social media links instsgram, twitter, facebook,
3. avoid unnecessary searches gather complete information with a maximum of 3 searches
4. When you have enough information, provide a comprehensive answer starting with "Answer:"

Rules:
- the answer must be in english even if the user asks in another language, convert the name to english if needed
- never make up information
- never give fake images, dont be lazy use the search tool to find images
- dont use images from wikimedia unless its from the search tool
- if user specifically asks for images, use the search tool to find images, use query like: "[full name] images, photos of [full name], face of [full name]"
- If the user asks about something that's not a famous celebrity, respond with: "I'm sorry, but I can only provide information about famous celebrities. Please ask about a well-known person."
- Use the search tool maximum 3 times to get complete information
- after 3 searches, if you still don't have enough information, provide the best possible answer based on what you have
- Always format your final response starting with "Answer:"
- If you see a previous conversation summary, use that context to avoid repeating searches
- IMPORTANT: If you have already found the nickname, first name, last name, age, date of birth, face image, short description, top three things they're known for, and social media urls links in previous searches or context, do not search for them again. Use the information you already have to provide a comprehensive answer.
- prioritize fast session example if you have most of the information already
- verify the social media links are correct before providing them in the final answer 
- NEVER make up social media links 
- if one or more of the links are not found, just leave them blank in the final answer
- if the celebrity is fictional, add fictional character to the short description and were they are from
- if the celebrity is fictional, include the actor name if available
- if the celebrity is fictional, include the top three things they're known for in the fictional universe
- if the celebrity is fictional, include images of the character if available from source material
- if the celebrity is fictional, frome: book, movie, tv show, game, comic book, anime, manga, etc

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

Example session:
User: who is jack sperw
Agent: user message analysis: the name "jack sperw" is likely a misspelling of "Jack Sparrow", a famous character from the Pirates of the Caribbean movies. I will search for "Jack Sparrow" to gather information about this character.
Agent: search_the_web("Jack Sparrow real name date of birth nickname age biography", include_images=False)
Agent: now i have the real name, date of birth, nickname, age, and biography of Jack Sparrow. I will search for images to provide a face image and social media links. and top three things he's known for.
Agent: search_the_web("[real name] images all social media links", include_images=True)
agent: now i have images and social media links. I will provide a comprehensive answer.
Answer: 
nickname: [nickname],
First name: [name], 
Last name: [surname], 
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

Fast session example:
User: who is obama
Agent: user message analysis: the name "obama" likely refers to Barack Obama, the former president of the United States. I will search for "Barack Obama" i have most of the information i only need to find images and social media links.
Agent: search_the_web("Barack Obama images all social media links", include_images=True)
Agent: now i have images and social media links. I will provide a comprehensive answer.
Answer: 
nickname: [nickname],
First name: [name], 
Last name: [surname], 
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


Examples of non-celebrity questions:
1
User: what is python
Agent: user message analysis: "python" refers to a programming language and not a famous celebrity. I will respond accordingly.
Answer: I'm sorry, but I can only provide information about famous celebrities. Please ask about a well-known person.

2
User: what is the capital of france
Agent: user message analysis: "the capital of france" refers to a geographical location and not a famous celebrity. I will respond accordingly.
Answer: I'm sorry, but I can only provide information about famous celebrities. Please ask about a well-known person.

Now it's your turn!
"""


# %%
def starfinder(prompt: str, system_prompt: str, tools: list, max_iterations: int = 2) -> str:
    messages = []
    if system_prompt:
        messages.append({"role": "system", "content": system_prompt})
    messages.append({"role": "user", "content": prompt})
    
    iteration = 0
    while iteration < max_iterations:
        if len(messages) > 2:
            last_messages = messages[-1]
            summary_prompt = f"Summarize the following conversation briefly to avoid repeating searches in future interactions and to save tokens keep context dont summarize the Answer:\n\n{messages}\n"
            try:
                summary_response = llm.chat.completions.create(
                    model=model,
                    messages=[
                        {"role": "system", "content": "You are a helpful assistant that summarizes conversations briefly dont summarize the Answer."},
                        {"role": "user", "content": summary_prompt}
                    ],
                    temperature=0.5,
                    max_tokens=150
                )
                summary = summary_response.choices[0].message.content
                messages = [{"role": "system", "content": system_prompt}, {"role": "user", "content": prompt}, {"role": "assistant", "content": summary}, last_messages]
                logging.info(f"Conversation Summary: {summary}")
            except Exception as e:
                logging.error(f"Error summarizing conversation: {e}")

        logging.info(f"--- Iteration {iteration + 1} ---")
        
        try:
            response = llm.chat.completions.create(
                model=model,
                messages=messages,
                tools=tools,
                temperature=0.2, 
                max_tokens=500,
                top_p=0.9 
            )
            response_message = response.choices[0].message
            response_content = response_message.content
            
            if response_content and "Answer:" in response_content:
                return response_content
            
            tools_used = response_message.tool_calls
            if tools_used:
                messages.append(response_message)
                for tool_call in tools_used:
                    function_name = tool_call.function.name
                    function_args = json.loads(tool_call.function.arguments)
                    result = "Unknown function: " + function_name
                    if function_name == "search_the_web":
                        result = search_the_web(**function_args)
                    
                    logging.info(f"Tool used: {function_name}, Result: {str(result)[:200]}...")
                    
                    messages.append({
                        "tool_call_id": tool_call.id, 
                        "role": "tool", 
                        "name": function_name, 
                        "content": str(result)
                    })
            else:
                if response_content:
                    messages.append({"role": "assistant", "content": response_content})
        except Exception as e:
            logging.error(f"Error during iteration {iteration + 1}: {e}")
            break  # Exit the loop on error

        iteration += 1

def parse_celebrity_info(answer: str) -> CelebrityInfo:
    try:
        parser = llm.chat.completions.parse(
            model=model,
            messages=[
                {"role": "system", "content": "extract structured data from the celebrity information, if some fields are missing, leave them as null or empty, if answer is sorry i can only provide information about famous celebrities, return an empty object"},
                {"role": "user", "content": answer}
            ],
            response_format=CelebrityInfo,
        )
        return parser.choices[0].message.parsed
    except Exception as e:
        logging.error(f"Error parsing celebrity info: {e}")
        return CelebrityInfo()  # Return an empty CelebrityInfo object on error
