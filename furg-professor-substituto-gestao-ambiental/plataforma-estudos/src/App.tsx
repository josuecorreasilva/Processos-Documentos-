import React, { useState } from 'react';
import { STUDY_TOPICS } from './data';
import { createEmptyTopicProgress, useStudyStore } from './hooks/useStudyStore';
import { Sidebar } from './components/Sidebar';
import { EvolutionPanel } from './components/EvolutionPanel';
import { DashboardView } from './components/DashboardView';
import { TopicListView } from './components/TopicListView';
import { TopicDetailView } from './components/TopicDetailView';
import { RehearsalView } from './components/RehearsalView';
import { ActionPlanView } from './components/ActionPlanView';
import { PodcastsView } from './components/PodcastsView';
import type { AppView } from './types';

export default function App() {
  const [activeView, setActiveView] = useState<AppView>('dashboard');
  const [selectedTopicId, setSelectedTopicId] = useState<string>(STUDY_TOPICS[0].id);

  const {
    data,
    metricsByTopic,
    globalStats,
    toggleSyllabusModule,
    toggleTimelineStep,
    markSlideViewed,
    markAllSlidesViewed,
    rateFlashcard,
    saveQuizAttempt,
    updateRubric,
    updateNotes,
    saveRehearsal,
    toggleActionItem,
    exportProgressJSON,
    importProgressJSON,
    resetProgress,
    togglePodcastRecall,
    markPodcastHeard,
  } = useStudyStore();

  const handleNavigate = (view: AppView, topicId?: string) => {
    if (topicId) setSelectedTopicId(topicId);
    setActiveView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const selectedTopic = STUDY_TOPICS.find((t) => t.id === selectedTopicId) ?? STUDY_TOPICS[0];
  const selectedProgress = data.topics[selectedTopic.id] ?? createEmptyTopicProgress();
  const selectedMetrics = metricsByTopic[selectedTopic.id];

  return (
    <div className="study-shell bg-[#090D16] bg-grid-pattern text-slate-100">
      <Sidebar
        activeView={activeView}
        selectedTopicId={selectedTopicId}
        onNavigate={handleNavigate}
        overallPct={globalStats.overallPct}
        metricsByTopic={metricsByTopic}
        onExportJSON={exportProgressJSON}
        onImportJSON={importProgressJSON}
        onReset={resetProgress}
      />

      <main className="study-main">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          {activeView === 'dashboard' && (
            <DashboardView
              data={data}
              metricsByTopic={metricsByTopic}
              globalStats={globalStats}
              onNavigate={handleNavigate}
            />
          )}

          {activeView === 'topics' && (
            <TopicListView metricsByTopic={metricsByTopic} onNavigate={handleNavigate} />
          )}

          {activeView === 'topic-detail' && (
            <TopicDetailView
              topic={selectedTopic}
              progress={selectedProgress}
              metrics={selectedMetrics}
              onNavigate={handleNavigate}
              onToggleSyllabus={(modId) => toggleSyllabusModule(selectedTopic.id, modId)}
              onToggleTimeline={(idx) => toggleTimelineStep(selectedTopic.id, idx)}
              onMarkSlideViewed={(idx) => markSlideViewed(selectedTopic.id, idx)}
              onMarkAllSlidesViewed={(total) => markAllSlidesViewed(selectedTopic.id, total)}
              onRateFlashcard={(cardId, rating) => rateFlashcard(selectedTopic.id, cardId, rating)}
              onSaveQuiz={(scorePct, answers) => saveQuizAttempt(selectedTopic.id, scorePct, answers)}
              onUpdateRubric={(rubric) => updateRubric(selectedTopic.id, rubric)}
              onUpdateNotes={(notes) => updateNotes(selectedTopic.id, notes)}
              recalledIds={selectedProgress.podcastRecallIds ?? []}
              onToggleRecall={(checkId) => togglePodcastRecall(selectedTopic.id, checkId)}
              onPodcastHeard={(minutes) => markPodcastHeard(selectedTopic.id, minutes)}
            />
          )}

          {activeView === 'podcasts' && (
            <PodcastsView
              initialTopicId={selectedTopicId}
              recalledByTopic={Object.fromEntries(
                Object.entries(data.topics).map(([topicId, progress]) => [topicId, progress.podcastRecallIds ?? []]),
              )}
              onToggleRecall={togglePodcastRecall}
              onHeard={markPodcastHeard}
            />
          )}

          {activeView === 'rehearsal' && (
            <RehearsalView
              initialTopicId={selectedTopicId}
              rehearsals={data.rehearsals}
              metricsByTopic={metricsByTopic}
              onSaveRehearsal={(topicId, secs, notes) =>
                saveRehearsal(topicId, secs, undefined, notes)
              }
            />
          )}

          {activeView === 'action-plan' && (
            <ActionPlanView
              checklist={data.actionChecklist}
              onToggleChecklist={toggleActionItem}
            />
          )}
        </div>
      </main>

      <EvolutionPanel
        stats={globalStats}
        metricsByTopic={metricsByTopic}
        onNavigate={handleNavigate}
      />
    </div>
  );
}
