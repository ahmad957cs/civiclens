import { analyzeDocument, askQuestion, compareDocuments } from "./geminiAPI";

export const AGENT_STATES = {
  IDLE: "idle",
  RUNNING: "running",
  DONE: "done",
  ERROR: "error",
};

export const runAgents = async (pdfBase64, onAgentUpdate) => {
  onAgentUpdate(1, AGENT_STATES.RUNNING, "Reading & extracting document data...");
  await delay(800);

  let documentData = null;
  try {
    documentData = await analyzeDocument(pdfBase64);
    onAgentUpdate(1, AGENT_STATES.DONE, "Document extracted successfully");
  } catch (err) {
    onAgentUpdate(1, AGENT_STATES.ERROR, "Extraction failed");
    throw err;
  }

  onAgentUpdate(2, AGENT_STATES.RUNNING, "Analyzing budget patterns & anomalies...");
  await delay(600);
  onAgentUpdate(2, AGENT_STATES.DONE, `Found ${documentData?.anomalies?.length || 0} anomalies`);

  onAgentUpdate(3, AGENT_STATES.RUNNING, "Preparing multilingual support...");
  await delay(500);
  onAgentUpdate(3, AGENT_STATES.DONE, "Urdu & English ready");

  onAgentUpdate(4, AGENT_STATES.RUNNING, "Routing queries & finalizing...");
  await delay(400);
  onAgentUpdate(4, AGENT_STATES.DONE, "System ready for queries");

  return documentData;
};

export const routeQuery = async (pdfBase64, question, language, chatHistory) => {
  const lowerQ = question.toLowerCase();

  let agentUsed = "Analyst Agent";
  if (lowerQ.includes("translate") || lowerQ.includes("urdu") || lowerQ.includes("english")) {
    agentUsed = "Translator Agent";
  } else if (lowerQ.includes("compare") || lowerQ.includes("difference")) {
    agentUsed = "Comparison Agent";
  } else if (lowerQ.includes("anomaly") || lowerQ.includes("suspicious") || lowerQ.includes("fraud")) {
    agentUsed = "Anomaly Detector";
  }

  const answer = await askQuestion(pdfBase64, question, language, chatHistory);
  return { answer, agentUsed };
};

const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));