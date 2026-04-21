'use client';

import { useState, useRef } from 'react';

export default function Home() {
  const [input, setInput] = useState('');
  const [feedback, setFeedback] = useState('');
  const [loading, setLoading] = useState(false);
  
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef<any>(null);

  // ---------------------------------------------------------
  // 🔊 NUEVA FUNCIÓN: El Manager Habla (Capa 4)
  // ---------------------------------------------------------
  const speakText = (textToSpeak: string) => {
    if (!('speechSynthesis' in window)) {
      console.warn("Tu navegador no soporta síntesis de voz.");
      return;
    }

    // Cortamos a la IA si ya estaba hablando para que no se superpongan audios
    window.speechSynthesis.cancel();

    // Preparamos el mensaje
    const utterance = new SpeechSynthesisUtterance(textToSpeak);
    utterance.lang = 'en-US'; // Forzamos el acento en inglés
    utterance.rate = 0.95;    // Velocidad un poco más pausada (1.0 es lo normal)
    utterance.pitch = 1.0;    // Tono de voz normal

    // ¡Habla!
    window.speechSynthesis.speak(utterance);
  };
  // ---------------------------------------------------------

  // 🎤 Función del Micrófono (Capa 3)
  const handleMicClick = () => {
    if (isListening) stopListening();
    else startListening();
  };

  const startListening = () => {
    const windowAny = window as any;
    const SpeechRecognition = windowAny.SpeechRecognition || windowAny.webkitSpeechRecognition;

    if (!SpeechRecognition) return alert("Usa Google Chrome o Edge para el micrófono.");

    recognitionRef.current = new SpeechRecognition();
    const recognition = recognitionRef.current;
    recognition.lang = 'en-US';
    recognition.continuous = true;
    recognition.interimResults = true;

    recognition.onresult = (event: any) => {
      let currentTranscript = "";
      for (let i = 0; i < event.results.length; i++) {
        currentTranscript += event.results[i][0].transcript;
      }
      setInput(currentTranscript);
    };

    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => setIsListening(false);
    recognition.onerror = (event: any) => {
      console.warn("Aviso del micrófono:", event.error);
      setIsListening(false);
    };

    recognition.start();
  };

  const stopListening = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
    }
  };

  // 🧠 Función para enviar a la IA (Capa 2 y 4)
  const handleSend = async () => {
    if (!input) return;
    if (isListening) stopListening(); 
    
    setLoading(true);
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: input }),
      });
      
      const data = await res.json();
      setFeedback(data.reply);
      
      // 👉 LA MAGIA OCURRE AQUÍ: Apenas llega la respuesta, la lee en voz alta
      speakText(data.reply);

    } catch (error) {
      setFeedback("Error de conexión con la IA.");
    }
    setLoading(false);
  };

  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-6 bg-slate-50 text-slate-800">
      <div className="w-full max-w-2xl bg-white rounded-xl shadow-lg p-8">
        
        <h1 className="text-3xl font-bold mb-2 text-center">Entrenador GRC - Simulador Total</h1>
        <div className="flex justify-center mb-4">
          <a href="/reporte" className="text-sm text-blue-600 hover:text-blue-800 underline font-medium">
            📊 Ver mi Reporte de Rendimiento
          </a>
        </div>
        <p className="text-slate-500 mb-6 text-center">
          "What is the main goal of an Information Security Management System (ISMS)?"
        </p>

        <div className="flex justify-center mb-6">
          <button
            onClick={handleMicClick}
            className={`flex items-center justify-center w-20 h-20 rounded-full text-3xl shadow-md transition-all duration-300 ${
              isListening 
                ? 'bg-red-500 animate-pulse text-white ring-4 ring-red-200' 
                : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
            }`}
          >
            {isListening ? '🛑' : '🎤'}
          </button>
        </div>
        
        {isListening && (
          <p className="text-center text-red-500 text-sm animate-pulse font-semibold mb-4">
            Listening in English... (Habla ahora)
          </p>
        )}

        <textarea
          className="w-full p-4 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none resize-none mb-4"
          rows={4}
          placeholder="Presiona el micrófono para hablar o escribe aquí..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />

        <button
          onClick={handleSend}
          disabled={loading || isListening}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-lg transition-colors disabled:bg-slate-400"
        >
          {loading ? 'Analizando tu respuesta...' : 'Enviar Respuesta a la IA'}
        </button>

        {feedback && (
          <div className="mt-8 p-6 bg-blue-50 rounded-lg border border-blue-200 relative">
            <h3 className="font-bold text-blue-900 mb-2">Feedback del Manager:</h3>
            <p className="text-slate-700 whitespace-pre-wrap mb-4">{feedback}</p>
            
            {/* Botón para volver a escuchar */}
            <button 
              onClick={() => speakText(feedback)}
              className="absolute top-6 right-6 bg-blue-200 hover:bg-blue-300 text-blue-800 p-2 rounded-full transition-colors"
              title="Escuchar de nuevo"
            >
              🔊
            </button>
          </div>
        )}

      </div>
    </main>
  );
}
