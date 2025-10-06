// Test celebrity object structure to verify null safety
const testCelebrity1 = {
  id: 1,
  first_name: null,
  last_name: null,
  nickname: null,
  age: null,
  date_of_birth: null,
  description: null,
  images: null,
  known_for: null,
  fictional_character: false,
  actor_name: null,
  from_work: null,
  instagram: null,
  twitter: null,
  facebook: null,
};

const testCelebrity2 = {
  id: 2,
  first_name: 'Wade',
  last_name: 'Wilson',
  nickname: 'Deadpool',
  age: 'Unknown',
  date_of_birth: null,
  description: 'A wisecracking mercenary',
  images: ['image1.jpg', 'image2.jpg'],
  known_for: ['Breaking fourth wall', 'Healing factor'],
  fictional_character: true,
  actor_name: 'Ryan Reynolds',
  from_work: 'Deadpool Movies',
  instagram: 'https://instagram.com/vancityreynolds',
  twitter: null,
  facebook: null,
};

// Test the safe property access patterns
function testSafeAccess(celebrity) {
  // These should now be safe:
  const firstName = celebrity.first_name || 'Unknown';
  const lastName = celebrity.last_name || 'Unknown';
  const fullName = `${firstName} ${lastName}`;
  const age = celebrity.age || 'Unknown';
  const dateStr = celebrity.date_of_birth
    ? new Date(celebrity.date_of_birth).toLocaleDateString()
    : 'Unknown';

  console.log('Safe access test passed:', fullName, age, dateStr);

  // Test arrays
  const hasImages = celebrity.images && celebrity.images.length > 0;
  const hasKnownFor = celebrity.known_for && celebrity.known_for.length > 0;

  console.log('Array checks:', { hasImages, hasKnownFor });

  return {
    firstName,
    lastName,
    fullName,
    age,
    dateStr,
    hasImages,
    hasKnownFor,
  };
}

// Test both cases
console.log('Test 1 (all nulls):', testSafeAccess(testCelebrity1));
console.log('Test 2 (has data):', testSafeAccess(testCelebrity2));

export { testCelebrity1, testCelebrity2, testSafeAccess };
