'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@supabase/supabase-js';
import Link from 'next/link';

// Inicializamos Supabase para leer los datos
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";
const supabase = createClient(supabaseUrl, supabaseKey);

export default function ReporteDashboard() {
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchEntrevistas() {
      // Pedimos a Supabase todas las filas, ordenadas por la más reciente
      const { data, error } = await supabase
        .from('interview_logs')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        console.error("Error cargando datos:", error);
      } else {
        setLogs(data || []);
      }
      setLoading(false);
    }

    fetchEntrevistas();
  }, []);

  return (
    <main className="min-h-screen bg-slate-100 p-8 text-slate-800 font-sans">
      <div className="max-w-5xl mx-auto">
        
        {/* ENCABEZADO (Se oculta al imprimir) */}
        <div className="flex justify-between items-center mb-8 print:hidden">
          <div>
            <h1 className="text-4xl font-bold text-slate-900">Dashboard GRC</h1>
            <p className="text-slate-500 mt-1">Tu historial de rendimiento en entrevistas</p>
          </div>
          <div className="flex gap-4">
            <Link href="/" className="bg-slate-300 hover:bg-slate-400 text-slate-800 font-semibold py-2 px-4 rounded-lg transition-colors">
              Volver al Simulador
            </Link>
            <button 
              onClick={() => window.print()}
              className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-lg transition-colors flex items-center gap-2"
            >
              🖨️ Guardar PDF
            </button>
          </div>
        </div>

        {/* CONTADOR DE MÉTRICAS */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 mb-8 flex items-center justify-between">
          <div>
            <h3 className="text-slate-500 font-medium uppercase tracking-wider text-sm">Total de Entrevistas</h3>
            <p className="text-4xl font-bold text-blue-600 mt-1">{logs.length}</p>
          </div>
          <div className="text-right">
            <p className="text-sm text-slate-400" suppressHydrationWarning>Reporte generado el: {new Date().toLocaleDateString()}</p>
          </div>
        </div>

        {/* LISTA DE ENTREVISTAS */}
        <h2 className="text-2xl font-bold text-slate-800 mb-4 border-b pb-2">Historial Detallado</h2>
        
        {loading ? (
          <p className="text-center text-slate-500 animate-pulse mt-10">Cargando datos desde la nube...</p>
        ) : logs.length === 0 ? (
          <p className="text-center text-slate-500 bg-white p-8 rounded-xl shadow-sm">No hay entrevistas registradas aún. ¡Ve a practicar!</p>
        ) : (
          <div className="space-y-6">
            {logs.map((log) => (
              <div key={log.id} className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 break-inside-avoid">
                <div className="mb-4">
                  <span className="bg-slate-100 text-slate-600 text-xs font-bold px-3 py-1 rounded-full mb-2 inline-block">
                    {new Date(log.created_at).toLocaleString()}
                  </span>
                  <h3 className="text-lg font-bold text-slate-800 mt-2">Pregunta:</h3>
                  <p className="text-slate-700">{log.question}</p>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-slate-50 p-4 rounded-lg border border-slate-100">
                    <h4 className="font-semibold text-slate-600 mb-1">🗣️ Tu Respuesta:</h4>
                    <p className="text-slate-700 text-sm">{log.user_answer}</p>
                  </div>
                  <div className="bg-blue-50 p-4 rounded-lg border border-blue-100">
                    <h4 className="font-semibold text-blue-800 mb-1">🤖 Feedback del Manager:</h4>
                    <p className="text-slate-700 text-sm whitespace-pre-wrap">{log.ai_feedback}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

      </div>
    </main>
  );
}
