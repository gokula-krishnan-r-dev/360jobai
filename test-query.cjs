const { createClient } = require('@supabase/supabase-js');
const supabase = createClient('https://cgllthcndpakmetixgyq.supabase.co', process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.VITE_SUPABASE_ANON_KEY);

async function test() {
  const { data, error } = await supabase
    .from('micro_tasks')
    .delete()
    .neq('id', '00000000-0000-0000-0000-000000000000');
  console.log('Delete all existing micro tasks:', error || 'Success');

  // Let's insert some diverse logical jobs
  const newTasks = [
    {
      title: 'Review New E-commerce App',
      description: 'Download the app, create an account, browse products, add 2 items to the cart, and proceed to checkout. Write a 50-word review focusing on the UI/UX.',
      category: 'App Testing',
      reward_amount: 150,
      estimated_minutes: 15,
      participants_needed: 100,
      participants_completed: 12,
      status: 'active',
      employer_id: 'dbd76ad7-6fcc-4a94-a0a5-176aa0557954'
    },
    {
      title: 'Transcribe Short Audio Clip (Hindi to English)',
      description: 'Listen to a 2-minute audio recording in Hindi and provide a full English translation transcript. Must be accurate and grammatically correct.',
      category: 'Transcription',
      reward_amount: 80,
      estimated_minutes: 10,
      participants_needed: 50,
      participants_completed: 45,
      status: 'active',
      employer_id: 'dbd76ad7-6fcc-4a94-a0a5-176aa0557954'
    },
    {
      title: 'Categorize 50 Product Images',
      description: 'You will be given a set of 50 images of clothing items. Categorize them into predefined buckets (e.g., T-shirt, Jeans, Jacket, Dress).',
      category: 'Data Entry',
      reward_amount: 120,
      estimated_minutes: 12,
      participants_needed: 200,
      participants_completed: 150,
      status: 'active',
      employer_id: 'dbd76ad7-6fcc-4a94-a0a5-176aa0557954'
    },
    {
      title: 'Take a Photo of a Local Pharmacy',
      description: 'Visit a nearby pharmacy and take a clear, high-resolution photo of the store front showing the signboard. Upload the image along with the store name and address.',
      category: 'Field Work',
      reward_amount: 250,
      estimated_minutes: 20,
      participants_needed: 500,
      participants_completed: 89,
      status: 'active',
      employer_id: 'dbd76ad7-6fcc-4a94-a0a5-176aa0557954'
    },
    {
      title: 'Test Checkout Flow on Website',
      description: 'Visit our staging website, add any item to the cart, and proceed to the payment page. Verify if all payment options load correctly. Take a screenshot of the final page.',
      category: 'App Testing',
      reward_amount: 100,
      estimated_minutes: 8,
      participants_needed: 50,
      participants_completed: 5,
      status: 'active',
      employer_id: 'dbd76ad7-6fcc-4a94-a0a5-176aa0557954'
    },
    {
      title: 'Record a 30-second Voice Greeting',
      description: 'Read the provided script clearly in English. The audio must be noise-free. This will be used to train our AI voice assistant.',
      category: 'Voice Notes',
      reward_amount: 60,
      estimated_minutes: 5,
      participants_needed: 1000,
      participants_completed: 432,
      status: 'active',
      employer_id: 'dbd76ad7-6fcc-4a94-a0a5-176aa0557954'
    },
    {
      title: 'Fill out Consumer Survey on Coffee Habits',
      description: 'Complete a 15-question survey about your daily coffee consumption, preferred brands, and spending habits.',
      category: 'Surveys',
      reward_amount: 50,
      estimated_minutes: 5,
      participants_needed: 500,
      participants_completed: 490,
      status: 'active',
      employer_id: 'dbd76ad7-6fcc-4a94-a0a5-176aa0557954'
    },
    {
      title: 'Remove Background from 10 Product Photos',
      description: 'Use any tool to cleanly remove the background from 10 product images we provide. Upload the resulting transparent PNG files.',
      category: 'Photo Edit',
      reward_amount: 150,
      estimated_minutes: 15,
      participants_needed: 20,
      participants_completed: 2,
      status: 'active',
      employer_id: 'dbd76ad7-6fcc-4a94-a0a5-176aa0557954'
    },
    {
      title: 'Search Google for 5 Specific Keywords and Report Rankings',
      description: 'Search for 5 specific keywords (provided after starting) on Google India. Report which website ranks at #1 for each keyword.',
      category: 'Data Entry',
      reward_amount: 70,
      estimated_minutes: 5,
      participants_needed: 100,
      participants_completed: 34,
      status: 'active',
      employer_id: 'dbd76ad7-6fcc-4a94-a0a5-176aa0557954'
    },
    {
      title: 'Identify Objects in 20 Images',
      description: 'Draw bounding boxes around cars, pedestrians, and traffic lights in 20 street-view images. Tool link provided upon starting.',
      category: 'AI Training',
      reward_amount: 200,
      estimated_minutes: 25,
      participants_needed: 50,
      participants_completed: 10,
      status: 'active',
      employer_id: 'dbd76ad7-6fcc-4a94-a0a5-176aa0557954'
    }
  ];

  // We duplicate them to ensure we have a good amount, but they look distinct
  let toInsert = [];
  for (let i = 0; i < 50; i++) {
    toInsert = toInsert.concat(newTasks.map(t => ({
      ...t,
      title: `${t.title} - Batch ${i + 1}`,
      reward_amount: t.reward_amount + Math.floor(Math.random() * 20),
      participants_completed: Math.floor(Math.random() * t.participants_needed)
    })));
  }

  const { error: insertError } = await supabase.from('micro_tasks').insert(toInsert);
  console.log('Insert diverse micro tasks:', insertError || `Success inserted ${toInsert.length} tasks`);
}
test();
