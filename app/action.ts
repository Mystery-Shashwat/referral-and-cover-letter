"use server";

import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY as string);

// --- 1. REFERRAL MESSAGE GENERATOR ---
export async function generateAiMessage(formData: {
  targetName: string;
  company: string;
  targetRole: string;
  jobId: string;
  jobLink: string;
  mySkills: string;
  format: string;
  tone: string; // NEW TONE PARAMETER
}) {
  try {
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
    
    // Define specific instructions based on the selected tone
    let toneInstructions = "";
    if (formData.tone === "casual") {
      toneInstructions = "Tone: Casual, friendly, and networking-focused. Sound like a peer reaching out for a quick chat.";
    } else if (formData.tone === "technical") {
      toneInstructions = "Tone: Highly direct, engineer-to-engineer, heavily focused on the technical stack, architecture, and problem-solving capabilities.";
    } else if (formData.tone === "enthusiastic") {
      toneInstructions = "Tone: Highly energetic and product-obsessed. Focus on how much you love the company's product/mission.";
    }

    const formatInstructions = formData.format === 'dm' 
      ? `
        You are writing a LinkedIn Direct Message (or connection request note). 
        CRITICAL RULES FOR DM:
        - MAXIMUM 60 words. Be ruthlessly concise.
        - BAN phrases like "I hope this finds you well," "I am writing to," or "I would like to express my interest."
        - Structure: Friendly greeting -> Immediate intent -> One sentence on technical fit -> Low-friction ask.
        `
      : `
        You are writing a formal email.
        CRITICAL RULES FOR EMAIL:
        - Include a professional Subject Line at the top.
        - Include bullet points for the Job Details (Role, ID, Link) to make it scannable.
        - Explain why their specific background makes them a strong fit.
        `;

    const prompt = `
      Write a message based on the following details.
      
      Candidate Skills/Background: ${formData.mySkills || "Software Engineering"}
      Target Role: ${formData.targetRole || "Software Engineer"}
      Target Company: ${formData.company || "your company"}
      Target Person: ${formData.targetName || "there"}
      Job ID: ${formData.jobId || "N/A"}
      Job Link: ${formData.jobLink || "N/A"}

      ${toneInstructions}
      ${formatInstructions}

      FINAL RULE: Output ONLY the raw message text. Do not include any introductory or conversational text before or after the message.
    `;

    const result = await model.generateContent(prompt);
    return { success: true, text: result.response.text() };
  } catch (error) {
    console.error("AI Generation Error:", error);
    return { success: false, text: "Failed to generate message." };
  }
}

// --- 2. COVER LETTER GENERATOR ---
export async function generateCoverLetter(formData: {
  resumeText: string;
  jobDescription: string;
  targetRole: string;
  company: string;
}) {
  try {
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
    const prompt = `
      You are an expert technical recruiter writing a cover letter.
      Write a highly professional, persuasive cover letter applying for the ${formData.targetRole} role at ${formData.company}.
      
      Job Description Requirements:
      ${formData.jobDescription}

      Candidate's Resume/Background:
      ${formData.resumeText}

      Rules:
      - Format the output as a standard formal letter. NO markdown formatting (do not use ** or ##).
      - Align the candidate's specific experiences strictly with the requirements in the job description.
      - Keep it to three or four concise paragraphs.
      - Output ONLY the letter text. No introductory remarks.
    `;

    const result = await model.generateContent(prompt);
    return { success: true, text: result.response.text() };
  } catch (error) {
    console.error("Cover Letter AI Error:", error);
    return { success: false, text: "Failed to generate cover letter." };
  }
}