import { parseUrl } from '../src/lib/parsers/url';

async function main() {
  console.log('Testing parseUrl...');
  try {
    const result = await parseUrl('https://example.com');
    console.log('Title:', result.title);
    console.log('Content length:', result.content.length);
    console.log('Content preview:', result.content.substring(0, 50));
    
    if (result.title === 'Example Domain' && result.content.includes('Example Domain')) {
      console.log('✅ Test Passed');
    } else {
      console.error('❌ Test Failed: Unexpected content');
      console.error('Received:', result.content);
      process.exit(1);
    }
  } catch (error) {
    console.error('❌ Test Error:', error);
    process.exit(1);
  }
}

main();
