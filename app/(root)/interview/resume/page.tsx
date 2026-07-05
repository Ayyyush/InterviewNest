import { redirect } from "next/navigation";

import ResumeUpload from "@/components/ResumeUpload";
import { getCurrentUser } from "@/lib/actions/auth.action";

// This is a SERVER component (no "use client", it's async). It does the
// trusted job of finding out who the logged-in user is -- the same pattern
// your interview/[id] page uses -- then hands that id to the client
// upload component below.
const ResumePage = async () => {
    const user = await getCurrentUser();

    // Safety: if somehow there's no user, send them to sign in.
    if (!user) redirect("/sign-in");

    return <ResumeUpload userId={user.id} />;
};

export default ResumePage;
