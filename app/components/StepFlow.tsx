"use client";

import type { ReactNode } from "react";

export type StepItem = {
  id: string;
  title: string;
  description?: string;
  badge?: string | number;
};

type StepFlowBarProps = {
  steps: StepItem[];
  currentIndex: number;
  onSelect: (index: number) => void;
  ariaLabel?: string;
};

export function StepFlowBar({
  steps,
  currentIndex,
  onSelect,
  ariaLabel = "Adım geçişleri",
}: StepFlowBarProps) {
  return (
    <nav className="ui-step-bar" aria-label={ariaLabel}>
      {steps.map((step, index) => {
        const active = index === currentIndex;
        const done = index < currentIndex;
        return (
          <button
            key={step.id}
            type="button"
            className={`ui-step-tab${active ? " is-active" : ""}${done ? " is-done" : ""}`}
            aria-current={active ? "step" : undefined}
            onClick={() => {
              onSelect(index);
              if (typeof window !== "undefined") {
                window.scrollTo({ top: 0, behavior: "smooth" });
              }
            }}
          >
            <span className="ui-step-index" aria-hidden="true">
              {done ? "✓" : index + 1}
            </span>
            <span className="ui-step-copy">
              <span className="ui-step-title">
                {step.title}
                {step.badge !== undefined ? (
                  <span className="ui-step-badge">{step.badge}</span>
                ) : null}
              </span>
              {step.description ? (
                <span className="ui-step-desc">{step.description}</span>
              ) : null}
            </span>
          </button>
        );
      })}
    </nav>
  );
}

type StepNavFooterProps = {
  currentIndex: number;
  totalSteps: number;
  onPrev: () => void;
  onNext: () => void;
  prevLabel?: string;
  nextLabel?: string;
  nextDisabled?: boolean;
  prevDisabled?: boolean;
  center?: ReactNode;
  endAction?: ReactNode;
};

export function StepNavFooter({
  currentIndex,
  totalSteps,
  onPrev,
  onNext,
  prevLabel = "← Geri",
  nextLabel = "İleri →",
  nextDisabled = false,
  prevDisabled = false,
  center,
  endAction,
}: StepNavFooterProps) {
  const isFirst = currentIndex <= 0;
  const isLast = currentIndex >= totalSteps - 1;
  const goTop = () => {
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };
  return (
    <div className="ui-step-footer" role="navigation" aria-label="Adım navigasyonu">
      <button
        type="button"
        className="ui-button ui-button-secondary"
        disabled={isFirst || prevDisabled}
        onClick={() => {
          onPrev();
          goTop();
        }}
      >
        {prevLabel}
      </button>
      <div className="ui-step-footer-center">
        {center ?? (
          <span>
            Adım <strong>{currentIndex + 1}</strong> / {totalSteps}
          </span>
        )}
      </div>
      {isLast && endAction ? (
        <div className="ui-step-footer-end">{endAction}</div>
      ) : (
        <button
          type="button"
          className="ui-button ui-button-primary"
          disabled={isLast || nextDisabled}
          onClick={() => {
            onNext();
            goTop();
          }}
        >
          {nextLabel}
        </button>
      )}
    </div>
  );
}
