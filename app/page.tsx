import PosonCardGenerator from '@/components/PosonCardGenerator';

export default function Home() {
  return (
    <main className="min-h-screen font-sans text-gray-900 bg-[#f7f5f0] flex flex-col items-center py-12 px-4" style={{ backgroundImage: "url('https://www.transparenttextures.com/patterns/wood-pattern.png')" }}>
      <div className="w-full max-w-4xl text-center mb-12">
        <h1 className="text-4xl md:text-5xl font-medium tracking-tight mb-4 text-orange-900">
          Generate Your Custom Poson Festival Greeting Card
        </h1>
        <p className="text-lg text-gray-600 max-w-2xl mx-auto">
          Create a beautifully detailed, unique blessing in seconds. Choose your aesthetic, personalize the message, and share it with your loved ones.
        </p>
      </div>

      <PosonCardGenerator />
    </main>
  );
}
