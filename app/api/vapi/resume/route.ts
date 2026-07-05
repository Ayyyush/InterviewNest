import { generateText } from "ai";
import { google } from "@ai-sdk/google";

import { db } from "@/firebase/admin";
import { getRandomInterviewCover } from "@/lib/utils";

// Simple health-check, same idea as your existing generate route.
export async function GET() {
    return Response.json({ success: true, data: "RESUME ROUTE OK" }, { status: 200 });
}

export async function POST(request: Request) {
    // The browser sends us the resume text plus how many questions to make
    // and who the user is. resumeText is the big new piece.
    const { resumeText, amount, userid } = await request.json();

    try {
        // Safety: if there's no resume text, stop early with a clear message.
        if (!resumeText || resumeText.trim().length < 30) {
            return Response.json(
                { success: false, error: "Resume text was empty or too short." },
                { status: 400 }
            );
        }

        // The chef (Gemini) reads the resume and writes questions from it.
        const { text: questions } = await generateText({
            // model: google("gemini-2.0-flash-001"),
            model: google("gemini-2.5-flash"),
            prompt: `You are preparing a personalised job interview based on a candidate's resume.

        Here is the candidate's resume text:
        """
        ${resumeText}
        """

        Based ONLY on this resume, prepare ${amount} interview questions.
        Mix questions about their listed skills, their projects, and their work experience.
        Ask at least one question that digs into a specific project or achievement they mention.
        The questions are going to be read by a voice assistant, so do not use "/" or "*"
        or any other special characters which might break the voice assistant.
        Return only the questions, formatted exactly like this:
        ["Question 1", "Question 2", "Question 3"]
    `,
        });

        // Wrap everything into one interview package and file it in the
        // Interviews drawer -- identical shape to your existing route so the
        // rest of the app (cards, interview page, feedback) works unchanged.
        const interview = {
            role: "Resume-based Interview",
            type: "mixed",
            level: "based on resume",
            techstack: ["resume"],
            questions: JSON.parse(questions),
            userId: userid,
            finalized: true,
            coverImage: getRandomInterviewCover(),
            createdAt: new Date().toISOString(),
        };

        const newInterview = await db.collection("interviews").add(interview);

        // We return the new interview's id so the browser can send the user
        // straight into taking it.
        return Response.json(
            { success: true, interviewId: newInterview.id },
            { status: 200 }
        );
    } catch (error) {
        console.error("Resume route error:", error);
        return Response.json({ success: false, error: String(error) }, { status: 500 });
    }
}