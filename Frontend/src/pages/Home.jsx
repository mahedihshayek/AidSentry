import { useState } from "react";
import Header from "../components/Header";
import MessageInput from "../components/MessageInput";
import ResultCard from "../components/ResultCard";
import HowItWorks from "../components/HowItWorks";
import Disclaimer from "../components/Disclaimer";
import { mockCheck } from "../mock";

export default function App() {
  const [text, setText] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  async function handleCheck() {
    if (!text.trim() || loading) return;
    setLoading(true);
    setResult(null);
    try {
      setResult(await mockCheck(text));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen">
      <Header />
      <main className="mx-auto w-full max-w-2xl px-4 pb-12">
        <MessageInput
          value={text}
          onChange={setText}
          onSubmit={handleCheck}
          loading={loading}
        />
        <ResultCard result={result} loading={loading} />
        <HowItWorks />
      </main>
      <Disclaimer />
    </div>
  );
}
