import React from "react";
import { KnowledgeStudioPlugin } from "./KnowledgeStudioPlugin";

export default function App() {
  return (
    <div className="min-h-screen bg-slate-100 flex flex-col p-4 md:p-6 overflow-x-hidden font-sans text-slate-900">
      <div className="max-w-7xl mx-auto w-full flex-grow flex flex-col">
        <KnowledgeStudioPlugin mode="embedded" />
      </div>
    </div>
  );
}
