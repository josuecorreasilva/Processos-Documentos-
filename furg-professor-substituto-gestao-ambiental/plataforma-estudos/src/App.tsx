import React, { useState } from 'react';
import { STUDY_TOPICS } from './data';
import { createEmptyTopicProgress, useStudyStore } from './hooks/useStudyStore';
import { AudioPlayerProvider, useAudioPlayer } from './context/AudioPlayerContext';
import { Sidebar } from './components/Sidebar';
import { MobileBottomNav } from './components/MobileBottomNav';
import { FloatingAudioPlayer } from './components/FloatingAudioPlayer';
import { DashboardView } from './components/DashboardView';
import { TopicListView } from './components/TopicListView';
import { TopicDetailView } from './components/TopicDetailView';
import { PodcastHubView } from './components/PodcastHubView';
import { RehearsalView } from './components/RehearsalView';
import { ActionPlanView } from './components/ActionPlanView';
import type { AppView } from './types';

type StudyStore = ReturnType<typeof useStudyStore>;

function AppShell({ store }: { store: StudyStore }) {
  const [activeView, setActiveView] = useState<AppView>('dashboard');
  const [selectedTopicId, setSelectedTopicId] = useState<string>(STUDY_TOPICS[0].id);
  const { currentTrack } = useAudioPlayer();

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
  } = store;

  const handleNavigate = (view: AppView, topicId?: string) => {
    if (topicId) setSelectedTopicId(topicId);
    setActiveView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const selectedTopic = STUDY_TOPICS.find((t) => t.id === selectedTopicId) ?? STUDY_TOPICS[0];
  const selectedProgress = data.topics[selectedTopic.id] ?? createEmptyTopicProgress();
  const selectedMetrics = metricsByTopic[selectedTopic.id];

  const bottomPadClass = currentTrack ? 'pb-44 lg:pb-24' : 'pb-24 lg:pb-10';

  return (
    <div className="min-h-screen bg-[#090D16] bg-grid-pattern text-slate-100 flex">
      <Sidebar
        activeView={activeView}
        selectedTopicId={selectedTopicId}
        onNavigate={handleNavigate}
        overallPct={globalStats.overallPct}
        streakDays={globalStats.streakDays}
        metricsByTopic={metricsByTopic}
        onExportJSON={exportProgressJSON}
        onImportJSON={importProgressJSON}
        onReset={resetProgress}
      />

      <main className={`flex-1 min-w-0 pt-14 lg:pt-0 ${bottomPadClass}`}>
        <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 py-4 sm:py-7">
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

          {activeView === 'podcasts' && (
            <PodcastHubView
              listenedAudioIds={data.listenedAudioIds}
              onNavigate={handleNavigate}
            />
          )}

          {activeView === 'topic-detail' && (
            <TopicDetailView
              topic={selectedTopic}
              progress={selectedProgress}
              metrics={selectedMetrics}
              listenedAudioIds={data.listenedAudioIds}
              onNavigate={handleNavigate}
              onToggleSyllabus={(modId) => toggleSyllabusModule(selectedTopic.id, modId)}
              onToggleTimeline={(idx) => toggleTimelineStep(selectedTopic.id, idx)}
              onMarkSlideViewed={(idx) => markSlideViewed(selectedTopic.id, idx)}
              onMarkAllSlidesViewed={(total) => markAllSlidesViewed(selectedTopic.id, total)}
              onRateFlashcard={(cardId, rating) => rateFlashcard(selectedTopic.id, cardId, rating)}
              onSaveQuiz={(scorePct, answers) => saveQuizAttempt(selectedTopic.id, scorePct, answers)}
              onUpdateRubric={(rubric) => updateRubric(selectedTopic.id, rubric)}
              onUpdateNotes={(notes) => updateNotes(selectedTopic.id, notes)}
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

      <FloatingAudioPlayer />
      <MobileBottomNav activeView={activeView} onNavigate={(view) => handleNavigate(view)} />
    </div>
  );
}

export default function App() {
  const store = useStudyStore();

  return (
    <AudioPlayerProvider
      onTrackCompleted={(track) =>
        store.markAudioListened(track.id, track.topicId, track.durationSec)
      }
    >
      <AppShell store={store} />
    </AudioPlayerProvider>
  );
}
