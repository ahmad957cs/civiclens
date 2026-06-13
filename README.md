# CivicLens — AI Civic Innovation Hackathon 2026

> **Ask Your Government Anything.**

CivicLens is an AI-powered open government data platform that transforms complex Pakistani government budget documents into simple, searchable, and understandable information for every citizen.

## Live Demo
https://civiclens.vercel.app

## Problem Statement
Citizens lack easy access to understandable government budget and policy data. This results in limited accountability and awareness, leading to reduced public trust and participation in governance.

## Solution
Upload any government document — Multi-Agent AI extracts, analyzes, and answers citizen questions in Urdu and English with cited proof from the actual document.

## Features
- Multi-Agent AI System — 4 specialized agents work simultaneously
- Bilingual Support — Urdu and English with one-click toggle
- Cited Answers — Every answer backed by document source
- Anomaly Detection — AI flags suspicious spending patterns
- Visual Analytics — Budget charts and sector breakdowns
- Voice Input — Speak questions in Urdu or English
- Document Comparison — Compare two government documents
- PDF Report Generator — Download citizen-friendly reports

## Multi-Agent Architecture
- Extractor Agent — Reads and parses government PDFs
- Analyst Agent — Detects anomalies and budget patterns
- Translator Agent — Converts Urdu to English and back
- Orchestrator — Routes queries to the right agent

## Tech Stack
- Frontend: React + Vite + Tailwind CSS
- AI: Groq API with LLaMA 3.3 70B
- Multi-Agent: Custom JS orchestrator
- Voice: Web Speech API
- Charts: Recharts
- PDF Export: jsPDF
- Deployment: Vercel

## Installation

git clone https://github.com/ahmad957cs/CivicLens---AI-Civic-Innovation-Hackathon-2026.git
cd CivicLens---AI-Civic-Innovation-Hackathon-2026
npm install

Create .env file:
VITE_GROQ_API_KEY=your_groq_api_key_here

Run:
npm run dev

## Team
Team CivicLens — University of Engineering and Technology Mardan (UET Mardan)
Built for Code for Pakistan — AI for Civic Innovation Hackathon 2026