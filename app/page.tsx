"use client";

import { useState } from "react";
import { generateAiMessage, generateCoverLetter } from "./action";
import { jsPDF } from "jspdf";

export default function ApplicationSuite() {
  // --- STATE: Tab Management ---
  const [activeTab, setActiveTab] = useState<"referral" | "coverLetter">("referral");

  // --- STATE: Referral Generator ---
  const [refData, setRefData] = useState({
    targetName: "",
    company: "",
    targetRole: "",
    jobId: "",
    jobLink: "",
    mySkills: "",
    format: "dm",
    tone: "casual",
  });
  
  const [refOutput, setRefOutput] = useState("Your generated message will appear here...");
  const [isRefLoading, setIsRefLoading] = useState(false);
  const [refCopied, setRefCopied] = useState(false);

  // --- STATE: Cover Letter Generator ---
  const [clData, setClData] = useState({ 
    resumeText: "", 
    jobDescription: "", 
    targetRole: "", 
    company: "" 
  });
  const [clOutput, setClOutput] = useState("");
  const [isClLoading, setIsClLoading] = useState(false);

  // --- HANDLERS: Referral ---
  const handleRefChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setRefData({ ...refData, [e.target.name]: e.target.value });
    setRefCopied(false); 
  };

  const handleGenerateRef = async () => {
    setIsRefLoading(true);
    setRefCopied(false);
    const result = await generateAiMessage(refData);
    setRefOutput(result.success ? result.text : "Oops! Something went wrong.");
    setIsRefLoading(false);
  };

  const copyRefToClipboard = () => {
    navigator.clipboard.writeText(refOutput);
    setRefCopied(true);
  };

  // --- HANDLERS: Cover Letter ---
  const handleClChange = (e: React.ChangeEvent<HTMLTextAreaElement | HTMLInputElement>) => {
    setClData({ ...clData, [e.target.name]: e.target.value });
  };

  const handleGenerateCl = async () => {
    setIsClLoading(true);
    const result = await generateCoverLetter(clData);
    setClOutput(result.success ? result.text : "Oops! Something went wrong.");
    setIsClLoading(false);
  };

  const downloadCoverLetterPDF = () => {
    const doc = new jsPDF();
    doc.setFont("Helvetica", "normal");
    doc.setFontSize(11);
    
    // Split text to fit A4 width (max width ~180mm)
    const splitText = doc.splitTextToSize(clOutput, 180);
    doc.text(splitText, 15, 20);
    
    doc.save(`Cover_Letter_${clData.company || "Application"}.pdf`);
  };

  return (
    <main className="min-h-screen p-8 bg-gray-50 text-gray-900">
      <div className="max-w-6xl mx-auto">
        
        {/* HEADER & TABS */}
        <div className="mb-8 border-b border-gray-300 pb-4">
          <h1 className="text-3xl font-bold mb-4">Application Suite</h1>
          <div className="flex space-x-4">
            <button 
              onClick={() => setActiveTab("referral")} 
              className={`pb-2 px-4 font-semibold transition-colors ${activeTab === "referral" ? "border-b-2 border-black text-black" : "text-gray-500 hover:text-black"}`}
            >
              Referral Messages
            </button>
            <button 
              onClick={() => setActiveTab("coverLetter")} 
              className={`pb-2 px-4 font-semibold transition-colors ${activeTab === "coverLetter" ? "border-b-2 border-black text-black" : "text-gray-500 hover:text-black"}`}
            >
              Cover Letters & PDFs
            </button>
          </div>
        </div>

        {/* ========================================= */}
        {/* TAB 1: REFERRAL MESSAGE GENERATOR         */}
        {/* ========================================= */}
        {activeTab === "referral" && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {/* Left: Form */}
            <div className="bg-white p-6 rounded-lg shadow border border-gray-200">
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Target Name</label>
                    <input type="text" name="targetName" onChange={handleRefChange} placeholder="e.g., Jane Doe" className="w-full p-2 border rounded bg-gray-50 focus:ring-2 focus:ring-black outline-none" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Company</label>
                    <input type="text" name="company" onChange={handleRefChange} placeholder="e.g., Rubrik or Amazon" className="w-full p-2 border rounded bg-gray-50 focus:ring-2 focus:ring-black outline-none" />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">Role You Want</label>
                  <input type="text" name="targetRole" onChange={handleRefChange} placeholder="e.g., Software Engineer I" className="w-full p-2 border rounded bg-gray-50 focus:ring-2 focus:ring-black outline-none" />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Job ID (Optional)</label>
                    <input type="text" name="jobId" onChange={handleRefChange} placeholder="e.g., 17758" className="w-full p-2 border rounded bg-gray-50 focus:ring-2 focus:ring-black outline-none" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Job Link (Optional)</label>
                    <input type="url" name="jobLink" onChange={handleRefChange} placeholder="https://..." className="w-full p-2 border rounded bg-gray-50 focus:ring-2 focus:ring-black outline-none" />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">Your Key Skills</label>
                  <textarea 
                    name="mySkills" 
                    onChange={handleRefChange} 
                    placeholder="e.g., B.Tech CSE, 11 months experience. Strong in C++ DSA, full-stack React.js/Node.js, and backend integration." 
                    className="w-full p-2 border rounded bg-gray-50 focus:ring-2 focus:ring-black outline-none" 
                    rows={3} 
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Format</label>
                    <select name="format" onChange={handleRefChange} className="w-full p-2 border rounded bg-gray-50 focus:ring-2 focus:ring-black outline-none">
                      <option value="dm">LinkedIn DM (Short)</option>
                      <option value="email">Email (Formal)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Tone Angle</label>
                    <select name="tone" onChange={handleRefChange} className="w-full p-2 border rounded bg-gray-50 focus:ring-2 focus:ring-black outline-none">
                      <option value="casual">Friendly & Casual</option>
                      <option value="technical">Direct & Technical</option>
                      <option value="enthusiastic">Product-Obsessed</option>
                    </select>
                  </div>
                </div>

                <button 
                  onClick={handleGenerateRef}
                  disabled={isRefLoading}
                  className="w-full mt-4 bg-black text-white p-3 rounded font-bold hover:bg-gray-800 disabled:bg-gray-400 transition-colors"
                >
                  {isRefLoading ? "Generating Magic..." : "Generate Message ✨"}
                </button>
              </div>
            </div>

            {/* Right: Output */}
            <div className="bg-gray-900 p-6 rounded-lg shadow flex flex-col">
              <h2 className="text-xl font-bold mb-4 text-white">AI Output</h2>
              <div className="flex-grow bg-gray-800 p-4 rounded border border-gray-700 text-gray-200 whitespace-pre-wrap font-sans text-sm overflow-y-auto min-h-[250px]">
                {isRefLoading ? <div className="animate-pulse h-full w-full bg-gray-700 rounded"></div> : refOutput}
              </div>
              <button 
                onClick={copyRefToClipboard}
                disabled={isRefLoading || refOutput.includes("appear here")}
                className={`mt-4 w-full p-3 rounded font-bold text-white transition-colors disabled:opacity-50 ${refCopied ? 'bg-green-600' : 'bg-blue-600 hover:bg-blue-700'}`}
              >
                {refCopied ? "Copied to Clipboard!" : "Copy Message"}
              </button>
            </div>
          </div>
        )}

        {/* ========================================= */}
        {/* TAB 2: COVER LETTER & PDF GENERATOR       */}
        {/* ========================================= */}
        {activeTab === "coverLetter" && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {/* Left: Inputs */}
            <div className="bg-white p-6 rounded-lg shadow border border-gray-200 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Target Role</label>
                  <input type="text" name="targetRole" onChange={handleClChange} placeholder="e.g., SDE II" className="w-full p-2 border rounded bg-gray-50 focus:ring-2 focus:ring-black outline-none" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Company</label>
                  <input type="text" name="company" onChange={handleClChange} placeholder="e.g., Wingify" className="w-full p-2 border rounded bg-gray-50 focus:ring-2 focus:ring-black outline-none" />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Paste Job Description</label>
                <textarea 
                  name="jobDescription" 
                  onChange={handleClChange} 
                  placeholder="Paste the full job requirements here..." 
                  className="w-full p-2 border rounded bg-gray-50 focus:ring-2 focus:ring-black outline-none" 
                  rows={5} 
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Paste Resume (Text format)</label>
                <textarea 
                  name="resumeText" 
                  onChange={handleClChange} 
                  placeholder="e.g., B.Tech CSE. 11 months experience. Skills: C++, JavaScript, React, Node.js..." 
                  className="w-full p-2 border rounded bg-gray-50 focus:ring-2 focus:ring-black outline-none" 
                  rows={5} 
                />
              </div>

              <button 
                onClick={handleGenerateCl}
                disabled={isClLoading}
                className="w-full bg-black text-white p-3 rounded font-bold hover:bg-gray-800 disabled:bg-gray-400 transition-colors"
              >
                {isClLoading ? "Drafting Letter..." : "Generate Cover Letter ✨"}
              </button>
            </div>

            {/* Right: Output & Download */}
            <div className="bg-gray-100 p-6 rounded-lg border border-gray-300 flex flex-col shadow-inner">
               <h2 className="text-xl font-bold mb-4 text-black">Document Preview</h2>
               <div className="flex-grow bg-white p-6 rounded border border-gray-200 text-black whitespace-pre-wrap font-serif text-sm overflow-y-auto min-h-[300px] shadow">
                  {isClLoading ? (
                    <div className="animate-pulse space-y-3">
                      <div className="h-4 bg-gray-300 rounded w-3/4"></div>
                      <div className="h-4 bg-gray-300 rounded w-full"></div>
                      <div className="h-4 bg-gray-300 rounded w-5/6"></div>
                    </div>
                  ) : (clOutput || "Your generated cover letter will appear here.")}
               </div>

               <button 
                  onClick={downloadCoverLetterPDF}
                  disabled={!clOutput || isClLoading}
                  className="mt-4 w-full bg-red-600 hover:bg-red-700 text-white p-3 rounded font-bold transition-colors disabled:opacity-50 shadow-md"
                >
                  Download as PDF 📄
                </button>
            </div>
          </div>
        )}

      </div>
    </main>
  );
}