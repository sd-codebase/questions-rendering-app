"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { Card, Spin, Alert, Flex, Tag, ConfigProvider, theme } from "antd";
import { QuestionApiResponse, QuestionData } from "@/app/types/question";
import { Question } from "@/app/components/question";
import { ImageSizeContext, DEFAULT_IMAGE_SIZE, WIDE_IMAGE_SIZE } from "@/app/components/image-size";

const Urls = {
  jeemains: process.env.NEXT_PUBLIC_JEE_MAINS_BASE_URL,
  jeeadvanced: process.env.NEXT_PUBLIC_JEE_ADVANCED_BASE_URL,
  neet: process.env.NEXT_PUBLIC_NEET_BASE_URL,
  mpscgs: process.env.NEXT_PUBLIC_MPSC_GS_BASE_URL,
  mhtcetpcm: process.env.NEXT_PUBLIC_MHT_CET_PCM_BASE_URL || "https://mhtcetpcm.entrancemocktest.in",
  mhtcetpcb: process.env.NEXT_PUBLIC_MHT_CET_PCB_BASE_URL || "https://mhtcetpcb.entrancemocktest.in",
  policebharti: process.env.NEXT_PUBLIC_POLICE_BHARTI_BASE_URL || "https://policebharti.entrancemocktest.in",
};

export default function RenderPage() {
  const params = useParams();
  const id = params.id as string;
  const thememode = params.thememode as string;
  const appName = params.appName as string;
  const kind = params.kind as string;
  const solutionFlag = params.solution as string;
  const showSolution = solutionFlag?.toLowerCase() === "yes";

  const [questionData, setQuestionData] = useState<QuestionData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchQuestion() {
      try {
        setLoading(true);
        setError(null);

        // One call: the backend picks the collection from `kind` and adds the solution when asked.
        const response = await fetch(`/api/render/${kind}/${id}/${appName}?solution=${showSolution ? "yes" : "no"}`);

        if (!response.ok) {
          setError(response.status === 404 ? "Question not found" : "Failed to load question");
          setQuestionData(null);
          return;
        }

        const apiResponse: QuestionApiResponse = await response.json();
        if (apiResponse.data) {
          setQuestionData(apiResponse.data);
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

    if (id && appName && kind) {
      fetchQuestion();
    }
  }, [id, appName, kind, showSolution]);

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
      <ImageSizeContext.Provider value={kind === "pyq" ? WIDE_IMAGE_SIZE : DEFAULT_IMAGE_SIZE}>
        <Card title={null} style={{ margin: 0, border: "none" }}>
          <Question
            question={questionData}
            showPyo={solutionFlag}
            resourceUrl={resourceUrl}
            solution={questionData.solution ?? null}
          />
        </Card>
      </ImageSizeContext.Provider>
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
