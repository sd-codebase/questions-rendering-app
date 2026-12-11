"use client";

import MathExpression from "./math-expression";
import { Typography, Flex, Space, Divider, Alert } from "antd";

const { Text } = Typography;

// Previous-year (exam / year) labels are hidden in every app for now
// (Play Misleading Claims review, Nov 2026). Set to false to show them again.
const HIDE_PYO = true;

interface QuestionProps {
  question: Record<string, any>;
  showPyo: string;
  resourceUrl: string;
  solution?: string | null;
}

export const Question = ({ question, showPyo, resourceUrl, solution }: QuestionProps) => {
  return (
    <Flex vertical style={{ flex: 1, fontSize: "1rem" }} gap={"0.75rem"}>
      {question.answer_note?.kind === "dispute" ? (
        <Alert
          type="error"
          showIcon
          message={`Answer dispute: answer key ${question.answer_note.answer_key ?? "—"}, model answer ${question.answer_note.model_answer}`}
        />
      ) : null}
      {question.answer_note?.kind === "no_key" ? (
        <Alert
          type="warning"
          showIcon
          message={`No answer key. Model answer: ${question.answer_note.model_answer}`}
        />
      ) : null}
      {/* Passage (JEE Advanced comprehension questions only) */}
      {question.paragraph?.content ? (
        <>
          <MathExpression
            exp={question.paragraph.content}
            resourceUrl={resourceUrl}
          />
          <Divider style={{ margin: "0.25rem 0" }} />
        </>
      ) : null}
      <MathExpression
        exp={question.question?.replaceAll("{{INTEGER_ANSWER}}", ".......")}
        resourceUrl={resourceUrl}
      />
      {!HIDE_PYO && showPyo?.toLowerCase() === "yes" && (
        <Text strong style={{ fontSize: "1rem" }}>
          {question.pyo}
        </Text>
      )}
      {/* Skip the option list when every option is empty (e.g. {"a":"","b":"",...}),
          so no bare "a) b) c) d)" labels are shown. */}
      {Object.keys(question.options || {})?.length > 0 &&
      Object.values(question.options).some(
        (v) => v !== null && v !== undefined && String(v).trim() !== ""
      ) ? (
        <>
          {Object.keys(question.options)?.map(
            (opKey: string, index: number) => (
              <Flex
                key={index}
                style={{ marginBottom: "0.5rem" }}
                gap={"0.25rem"}
              >
                <Text strong style={{ fontSize: "1rem", minWidth: "1.5rem" }}>
                  {opKey})
                </Text>

                <MathExpression
                  exp={question.options[opKey]}
                  resourceUrl={resourceUrl}
                />
              </Flex>
            )
          )}
        </>
      ) : null}
      {/* Solution (review mode: the apps send showPyo="yes"; quiz mode sends "no") */}
      {solution ? (
        <>
          <Divider orientation="left" style={{ margin: "0.5rem 0" }}>
            Solution
          </Divider>
          <MathExpression exp={solution} resourceUrl={resourceUrl} />
        </>
      ) : null}
    </Flex>
  );
};
