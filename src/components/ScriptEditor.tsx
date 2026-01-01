"use client";

import React, { useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Sparkles } from "lucide-react";

type Props = {
    value: string;
    onChange: (value: string) => void;
    analysis?: any;
};

export function ScriptEditor({ value, onChange, analysis }: Props) {
    const suggested = useMemo(() => {
        const s = analysis?.script || analysis?.suggestedScript || "";
        return typeof s === "string" ? s : "";
    }, [analysis]);

    return (
        <div className="rounded-xl border bg-card p-4 space-y-3">
            <div className="flex items-center justify-between gap-3">
                <div className="font-medium">Script</div>
                {suggested ? (
                    <Button
                        type="button"
                        variant="secondary"
                        size="sm"
                        onClick={() => onChange(suggested)}
                    >
                        <Sparkles className="mr-2 h-4 w-4" />
                        Use suggested
                    </Button>
                ) : null}
            </div>

            <Textarea
                value={value}
                onChange={(e) => onChange(e.target.value)}
                placeholder="Your script goes here"
                className="min-h-[220px]"
            />
        </div>
    );
}