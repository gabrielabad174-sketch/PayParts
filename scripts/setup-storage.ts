import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseAnonKey) {
  console.error('Missing Supabase credentials in environment variables')
  process.exit(1)
}

const supabase = createClient(supabaseUrl, supabaseAnonKey)

async function setupStorage() {
  console.log('Setting up storage bucket...')

  try {
    // List existing buckets
    const { data: buckets, error: listError } = await supabase.storage.listBuckets()

    if (listError) {
      console.error('Error listing buckets:', listError)
      return
    }

    // Check if 'parts' bucket already exists
    const partsBucketExists = buckets?.some((bucket) => bucket.name === 'parts')

    if (partsBucketExists) {
      console.log('✓ "parts" bucket already exists')
      return
    }

    // Create the bucket
    console.log('Creating "parts" bucket...')
    const { data, error } = await supabase.storage.createBucket('parts', {
      public: true,
    })

    if (error) {
      console.error('Error creating bucket:', error)
      return
    }

    console.log('✓ "parts" bucket created successfully')
    console.log('✓ Storage is now ready for image uploads')
  } catch (error) {
    console.error('Unexpected error:', error)
  }
}

setupStorage()
