"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { Card, Spin, Alert, Flex, Tag, ConfigProvider, theme } from "antd";
import { QuestionApiResponse, QuestionData } from "@/app/types/question";
import { Question } from "@/app/components/question";

const Urls = {
  jeemains: process.env.NEXT_PUBLIC_JEE_MAINS_BASE_URL,
  jeeadvanced: process.env.NEXT_PUBLIC_JEE_ADVANCED_BASE_URL,
  neet: process.env.NEXT_PUBLIC_NEET_BASE_URL,
  mpscgs: process.env.NEXT_PUBLIC_MPSC_GS_BASE_URL,
  mhtcetpcm: process.env.NEXT_PUBLIC_MHT_CET_PCM_BASE_URL || "https://mhtcetpcm.entrancemocktest.in",
  mhtcetpcb: process.env.NEXT_PUBLIC_MHT_CET_PCB_BASE_URL || "https://mhtcetpcb.entrancemocktest.in",
  policebharti: process.env.NEXT_PUBLIC_POLICE_BHARTI_BASE_URL || "https://policebharti.entrancemocktest.in",
};

export default function QuestionPage() {
  const params = useParams();
  const id = params.id as string;
  const thememode = params.thememode as string;
  const appName = params.appName as string;
  const showPyo = params.showPyo as string;

  const [questionData, setQuestionData] = useState<QuestionData | null>(null);
  const [solution, setSolution] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchQuestion() {
      try {
        setLoading(true);
        setError(null);

        const response = await fetch(`/api/questions/${id}/${appName}`);

        if (!response.ok) {
          if (response.status === 404) {
            setError("Question not found");
          } else {
            setError("Failed to load question");
          }
          setQuestionData(null);
          return;
        }

        const apiResponse: QuestionApiResponse = await response.json();

        if (apiResponse.data) {
          setQuestionData(apiResponse.data);

          // Review mode (showPyo = "yes"): also load the solution and show it after the options.
          setSolution(null);
          if (showPyo?.toLowerCase() === "yes") {
            try {
              const sr = await fetch(`/api/solutions/${id}/${appName}`);
              if (sr.ok) {
                const sj = await sr.json();
                setSolution(sj?.data?.solution ?? null);
                if (sj?.data?.answer_note) {
                  setQuestionData((prev) => (prev ? { ...prev, answer_note: sj.data.answer_note } : prev));
                }
              }
            } catch {
              // no solution available: show the question alone
            }
          }
        } else {
          setError("Invalid response format");
        }
      } catch (err) {
        console.error("Error fetching question:", err);
        setError("Failed to load question");
        setQuestionData(null);
      } finally {
        setLoading(false);
      }
    }

    if (id && appName) {
      fetchQuestion();
    }
  }, [id, appName, showPyo]);

  const isDark = thememode === "dark";
  const { defaultAlgorithm, darkAlgorithm } = theme;

  const content = () => {
    // Loading state
    if (loading) {
      return (
        <Flex justify="center" align="center" style={{ minHeight: "50vh" }}>
          <Spin size="large" />
        </Flex>
      );
    }

    // Error state
    if (error || !questionData) {
      return (
        <Alert
          message={error || "Question Not Found"}
          description={`Unable to load question with ID: ${id}`}
          type="error"
          showIcon
        />
      );
    }

    // Success state
    const baseUrl = Urls[appName as keyof typeof Urls];

    const resourceUrl = baseUrl
      ? `${baseUrl}/resources-data/${appName}/${questionData.resources_directory}`
      : "";

    return (
      <Card title={null} style={{ margin: 0, border: "none" }}>
        <Question
          question={questionData}
          showPyo={showPyo}
          resourceUrl={resourceUrl}
          solution={solution}
        />
      </Card>
    );
  };

  return (
    <ConfigProvider
      theme={{
        algorithm: isDark ? darkAlgorithm : defaultAlgorithm,
      }}
    >
      <div
        style={{
          minHeight: "100vh",
          backgroundColor: isDark ? "#141414" : "#f5f5f5",
        }}
      >
        <div style={{ maxWidth: "1024px", margin: "0 auto" }}>{content()}</div>
      </div>
    </ConfigProvider>
  );
}
