import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

// 1. Inicializamos Supabase usando tus variables de entorno
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";
const supabase = createClient(supabaseUrl, supabaseKey);

export async function POST(req: Request) {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.error("❌ ERROR: La clave GEMINI_API_KEY no existe.");
      return NextResponse.json({ reply: "Error de API Key" });
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    const body = await req.json();
    const textoDelUsuario = body.message;
    
    console.log("✅ Mensaje del usuario recibido:", textoDelUsuario);
    console.log("⏳ Llamando a Google AI Studio...");

    // 2. Usamos el modelo 2.5
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

    // 3. El Prompt en Inglés
    const promptFinal = `You are a Cybersecurity Hiring Manager evaluating a candidate. Read their answer, kindly correct their English grammar if necessary, and provide a brief technical tip about GRC controls. 
IMPORTANT: You must generate your entire response strictly in English.

Candidate's answer: "${textoDelUsuario}"`;

    const result = await model.generateContent(promptFinal);
    const respuestaIA = result.response.text();
    
    console.log("✅ Respuesta de Google recibida con éxito.");

    // 4. 👉 GUARDAMOS EL REGISTRO EN SUPABASE
    const { error: dbError } = await supabase
      .from('interview_logs')
      .insert([
        { 
          question: "What is the main goal of an Information Security Management System (ISMS)?", 
          user_answer: textoDelUsuario, 
          ai_feedback: respuestaIA 
        }
      ]);

    // 5. Verificamos si hubo error al guardar en la nube
    if (dbError) {
      console.error("❌ Error guardando en Supabase:", dbError);
    } else {
      console.log("💾 ¡Entrevista guardada en la base de datos exitosamente!");
    }

    // 6. Devolvemos la respuesta a la pantalla
    return NextResponse.json({ reply: respuestaIA });

  } catch (error) {
    console.error("❌ Error en el servidor:", error);
    return NextResponse.json({ reply: "Error de conexión." }, { status: 500 });
  }
}
