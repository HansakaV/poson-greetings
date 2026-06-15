import { Metadata, ResolvingMetadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';

interface Props {
  params: Promise<{ cardId: string }>;
}

export async function generateMetadata(
  { params }: Props,
  parent: ResolvingMetadata
): Promise<Metadata> {
  const resolvedParams = await params;
  const cardId = resolvedParams.cardId;
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
  
  const imageUrl = supabaseUrl ? `${supabaseUrl}/storage/v1/object/public/poson-cards/cards/${cardId}.png` : '';

  return {
    title: 'I created a custom Poson Blessing for you!',
    description: 'Create your own unique Poson Festival greeting card instantly at Ebix Software Solution.',
    openGraph: {
      title: 'I created a custom Poson Blessing for you!',
      description: 'Create your own unique Poson Festival greeting card instantly at Ebix Software Solution.',
      images: [
        {
          url: imageUrl,
          width: 900,
          height: 1200,
          alt: 'Poson Greeting Card',
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: 'I created a custom Poson Blessing for you!',
      description: 'Create your own unique Poson Festival greeting card instantly at Ebix Software Solution.',
      images: [imageUrl],
    },
  };
}

export default async function SharePage({ params }: Props) {
  const resolvedParams = await params;
  const cardId = resolvedParams.cardId;
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
  const imageUrl = supabaseUrl ? `${supabaseUrl}/storage/v1/object/public/poson-cards/cards/${cardId}.png` : '';

  return (
    <div className="min-h-screen bg-[#f7f5f0] flex flex-col items-center justify-center p-4" style={{ backgroundImage: "url('https://www.transparenttextures.com/patterns/wood-pattern.png')" }}>
      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl overflow-hidden p-6 text-center">
        <h1 className="text-2xl font-semibold mb-4 text-orange-600">A Poson Blessing For You</h1>
        
        {imageUrl ? (
          <div className="relative aspect-[3/4] w-full rounded-xl overflow-hidden mb-6 shadow-md border border-gray-100">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img 
              src={imageUrl} 
              alt="Poson Greeting Card" 
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
          </div>
        ) : (
          <div className="aspect-[3/4] w-full flex items-center justify-center bg-gray-100 text-gray-500 rounded-xl mb-6">
            Image preview unavailable (Storage not configured)
          </div>
        )}

        <Link 
          href="/"
          className="inline-block w-full py-3 px-4 bg-orange-600 text-white rounded-lg font-medium hover:bg-orange-700 transition"
        >
          Create Your Own Card
        </Link>
      </div>
    </div>
  );
}
