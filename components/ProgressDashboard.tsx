"use client";

import { useMemo } from "react";
import { TrendingUp, Award, Target, Repeat } from "lucide-react";

// ---- Types kept loose so it drops in without fighting your global types ----
type CategoryScore = { name: string; score: number; comment?: string };
type FeedbackItem = {
    id: string;
    interviewId: string;
    totalScore: number; 
    categoryScores: CategoryScore[];
    areasForImprovement?: string[];
    createdAt: string;
    role?: string; // optional, filled in from interview join
};

const ProgressDashboard = ({ feedbacks }: { feedbacks: FeedbackItem[] }) => {
    // ---------- Derived numbers (computed once) ----------
    const stats = useMemo(() => {
        if (!feedbacks.length) {
            return { avg: 0, best: 0, count: 0, weakness: "—", trend: 0, streak: 0 };
        }
        const scores = feedbacks.map((f) => f.totalScore ?? 0);
        const avg = Math.round(scores.reduce((a, b) => a + b, 0) / scores.length);
        const best = Math.max(...scores);
        const count = feedbacks.length;

        // Most common area for improvement across all interviews.
        const freq: Record<string, number> = {};
        feedbacks.forEach((f) =>
            (f.areasForImprovement ?? []).forEach((a) => {
                const key = a.trim();
                freq[key] = (freq[key] || 0) + 1;
            })
        );
        const weakness =
            Object.entries(freq).sort((a, b) => b[1] - a[1])[0]?.[0] ?? "—";

        // Trend = latest score minus first score.
        const trend = scores[scores.length - 1] - scores[0];

        // Improvement streak: count how many of the most recent interviews
        // each scored higher than the one before it, walking backwards.
        let streak = 0;
        for (let i = scores.length - 1; i > 0; i--) {
            if (scores[i] > scores[i - 1]) streak++;
            else break;
        }

        return { avg, best, count, weakness, trend, streak };
    }, [feedbacks]);

    // Average score per skill category (for the radar).
    const radarData = useMemo(() => {
        const totals: Record<string, { sum: number; n: number }> = {};
        feedbacks.forEach((f) =>
            (f.categoryScores ?? []).forEach((c) => {
                if (!totals[c.name]) totals[c.name] = { sum: 0, n: 0 };
                totals[c.name].sum += c.score;
                totals[c.name].n += 1;
            })
        );
        return Object.entries(totals).map(([name, { sum, n }]) => ({
            name,
            value: Math.round(sum / n),
        }));
    }, [feedbacks]);

    if (!feedbacks.length) {
        return (
            <div className="rounded-2xl border border-light-800/40 bg-dark-200 p-8 text-center text-light-400">
                No interview history yet. Complete an interview to see your progress.
            </div>
        );
    }

    return (
        <div className="flex flex-col gap-6">
            {/* ---------- STAT CARDS ---------- */}
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                <StatCard
                    icon={<TrendingUp size={18} />}
                    label="Average Score"
                    value={`${stats.avg}`}
                    suffix="/100"
                />
                <StatCard
                    icon={<Award size={18} />}
                    label="Best Score"
                    value={`${stats.best}`}
                    suffix="/100"
                    accent="success"
                />
                <StatCard
                    icon={<Repeat size={18} />}
                    label="Interviews Taken"
                    value={`${stats.count}`}
                />
                <StatCard
                    icon={<Target size={18} />}
                    label="Trend"
                    value={`${stats.trend >= 0 ? "+" : ""}${stats.trend}`}
                    accent={stats.trend >= 0 ? "success" : "destructive"}
                />
            </div>
            {/* Improvement streak badge */}
            {stats.streak >= 1 && (
                <div className="flex items-center gap-3 rounded-2xl border border-success-200/30 bg-success-200/10 p-4">
                    <span className="text-2xl">🔥</span>
                    <div>
                        <p className="font-semibold text-success-200">
                            {stats.streak}-interview improving streak!
                        </p>
                        <p className="text-sm text-light-400">
                            {stats.streak === 1
                                ? "You beat your previous score. Keep it going."
                                : `Your last ${stats.streak} interviews each improved on the one before.`}
                        </p>
                    </div>
                </div>
            )}
            {/* Most common area to improve — motivational insight */}
            <div className="rounded-2xl border border-primary-200/20 bg-dark-200 p-5">
                <p className="text-sm text-light-400">Focus area to level up</p>
                <p className="mt-1 text-lg font-semibold text-primary-100">
                    {stats.weakness}
                </p>
            </div>

            {/* ---------- CHARTS GRID ---------- */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                <ChartCard title="Score Trend Over Time">
                    <LineChart
                        points={feedbacks.map((f, i) => ({
                            x: i,
                            y: f.totalScore ?? 0,
                            label: shortDate(f.createdAt),
                        }))}
                    />
                </ChartCard>

                <ChartCard title="Score per Interview">
                    <BarChart
                        bars={feedbacks.map((f, i) => ({
                            value: f.totalScore ?? 0,
                            label: f.role ? f.role.slice(0, 10) : `#${i + 1}`,
                        }))}
                    />
                </ChartCard>

                <ChartCard title="Skill Breakdown (average)" full>
                    <RadarChart data={radarData} />
                </ChartCard>
            </div>
        </div>
    );
};

/* ============================ SUB-COMPONENTS ============================ */

function StatCard({
    icon,
    label,
    value,
    suffix,
    accent,
}: {
    icon: React.ReactNode;
    label: string;
    value: string;
    suffix?: string;
    accent?: "success" | "destructive";
}) {
    const color =
        accent === "success"
            ? "text-success-200"
            : accent === "destructive"
            ? "text-destructive-200"
            : "text-primary-200";
    return (
        <div className="rounded-2xl border border-light-800/40 bg-dark-200 p-5">
            <div className="flex items-center gap-2 text-light-400">
                {icon}
                <span className="text-xs sm:text-sm">{label}</span>
            </div>
            <p className={`mt-3 text-2xl font-bold sm:text-3xl ${color}`}>
                {value}
                {suffix && <span className="text-base text-light-400">{suffix}</span>}
            </p>
        </div>
    );
}

function ChartCard({
    title,
    children,
    full,
}: {
    title: string;
    children: React.ReactNode;
    full?: boolean;
}) {
    return (
        <div
            className={`rounded-2xl border border-light-800/40 bg-dark-200 p-5 ${
                full ? "lg:col-span-2" : ""
            }`}
        >
            <h3 className="mb-4 text-base font-semibold text-light-100">{title}</h3>
            {children}
        </div>
    );
}

/* ---------- LINE CHART (responsive via viewBox) ---------- */
function LineChart({
    points,
}: {
    points: { x: number; y: number; label: string }[];
}) {
    const W = 300;
    const H = 140;
    const pad = 24;
    const maxX = Math.max(1, points.length - 1);
    const xScale = (x: number) => pad + (x / maxX) * (W - pad * 2);
    const yScale = (y: number) => H - pad - (y / 100) * (H - pad * 2);

    const path = points
        .map((p, i) => `${i === 0 ? "M" : "L"} ${xScale(p.x)} ${yScale(p.y)}`)
        .join(" ");

    return (
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img">
            {[0, 25, 50, 75, 100].map((g) => (
                <line
                    key={g}
                    x1={pad}
                    x2={W - pad}
                    y1={yScale(g)}
                    y2={yScale(g)}
                    stroke="#4f557d"
                    strokeWidth="0.5"
                    opacity="0.3"
                />
            ))}
            {points.length > 1 && (
                <path d={path} fill="none" stroke="#cac5fe" strokeWidth="2" />
            )}
            {points.map((p, i) => (
                <circle key={i} cx={xScale(p.x)} cy={yScale(p.y)} r="3" fill="#cac5fe" />
            ))}
        </svg>
    );
}

/* ---------- BAR CHART ---------- */
function BarChart({ bars }: { bars: { value: number; label: string }[] }) {
    const W = 300;
    const H = 140;
    const pad = 24;
    const bw = (W - pad * 2) / bars.length;
    const yScale = (y: number) => (y / 100) * (H - pad * 2);

    return (
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img">
            {bars.map((b, i) => {
                const h = yScale(b.value);
                const x = pad + i * bw + bw * 0.2;
                return (
                    <g key={i}>
                        <rect
                            x={x}
                            y={H - pad - h}
                            width={bw * 0.6}
                            height={h}
                            rx="3"
                            fill="#cac5fe"
                            opacity="0.85"
                        />
                        <text
                            x={x + bw * 0.3}
                            y={H - pad - h - 4}
                            fill="#d6e0ff"
                            fontSize="8"
                            textAnchor="middle"
                        >
                            {b.value}
                        </text>
                    </g>
                );
            })}
        </svg>
    );
}

/* ---------- RADAR CHART ---------- */
function RadarChart({ data }: { data: { name: string; value: number }[] }) {
    const size = 260;
    const c = size / 2;
    const r = size / 2 - 50;
    const n = data.length;
    if (!n) return null;

    const angle = (i: number) => (Math.PI * 2 * i) / n - Math.PI / 2;
    const point = (i: number, val: number) => {
        const rr = (val / 100) * r;
        return [c + rr * Math.cos(angle(i)), c + rr * Math.sin(angle(i))];
    };

    const poly = data
        .map((d, i) => point(i, d.value).join(","))
        .join(" ");

    return (
        <div className="flex justify-center">
            <svg viewBox={`0 0 ${size} ${size}`} className="w-full max-w-[340px]">
                {[25, 50, 75, 100].map((g) => (
                    <polygon
                        key={g}
                        points={data
                            .map((_, i) => point(i, g).join(","))
                            .join(" ")}
                        fill="none"
                        stroke="#4f557d"
                        strokeWidth="0.5"
                        opacity="0.4"
                    />
                ))}
                {data.map((_, i) => {
                    const [x, y] = point(i, 100);
                    return (
                        <line
                            key={i}
                            x1={c}
                            y1={c}
                            x2={x}
                            y2={y}
                            stroke="#4f557d"
                            strokeWidth="0.5"
                            opacity="0.4"
                        />
                    );
                })}
                <polygon
                    points={poly}
                    fill="#cac5fe"
                    fillOpacity="0.25"
                    stroke="#cac5fe"
                    strokeWidth="2"
                />
                {data.map((d, i) => {
                    const [x, y] = point(i, 112);
                    return (
                        <text
                            key={i}
                            x={x}
                            y={y}
                            fill="#6870a6"
                            fontSize="8"
                            textAnchor="middle"
                            dominantBaseline="middle"
                        >
                            {d.name.split(" ")[0]}
                        </text>
                    );
                })}
            </svg>
        </div>
    );
}

/* ---------- helpers ---------- */
function shortDate(iso: string) {
    const d = new Date(iso);
    return `${d.getMonth() + 1}/${d.getDate()}`;
}

export default ProgressDashboard;