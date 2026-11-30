import React from 'react';
import type { SlideSpec, StudyTopic } from '../types';
import { Mic } from 'lucide-react';

interface SlidePreviewCardProps {
  topic: StudyTopic;
  slide: SlideSpec;
  slideIndex: number;
  totalSlides: number;
  showNotes?: boolean;
  compact?: boolean;
}

export const SlidePreviewCard: React.FC<SlidePreviewCardProps> = ({
  topic,
  slide,
  slideIndex,
  totalSlides,
  showNotes = true,
  compact = false,
}) => {
  const renderBulletText = (item: [string, string] | string) => {
    if (Array.isArray(item)) {
      return (
        <span>
          <strong className="text-teal-200 font-semibold">{item[0]}</strong>{' '}
          <span className="text-slate-300">{item[1]}</span>
        </span>
      );
    }
    return <span className="text-slate-200">{item}</span>;
  };

  return (
    <div className="space-y-3">
      {/* 16:9 Slide Frame inspired directly by Júlia's Navy/Teal/Gold presentation template */}
      <div
        className={`relative rounded-2xl overflow-hidden border border-slate-700/80 shadow-2xl shadow-black/50 ${
          slide.kind === 'cover'
            ? 'bg-gradient-to-br from-[#0B2038] via-[#0F2A44] to-[#08192B]'
            : 'bg-[#0E1626]'
        }`}
      >
        {/* Top Navy Accent Bar */}
        <div className="h-1.5 w-full bg-gradient-to-r from-[#0F2A44] via-[#007A8C] to-[#B88C3A]" />

        <div className={compact ? 'p-5 min-h-[320px] flex flex-col' : 'p-6 sm:p-8 min-h-[420px] flex flex-col'}>
          {slide.kind === 'cover' ? (
            <div className="flex-1 flex flex-col justify-between py-2">
              <div className="space-y-3">
                <div className="inline-flex items-center gap-2 text-[11px] font-mono uppercase tracking-widest text-amber-300 bg-amber-500/10 border border-amber-500/25 px-3 py-1 rounded-full">
                  FURG · Instituto de Oceanografia · Prova Didática · Ponto {String(topic.number).padStart(2, '0')}
                </div>
                <h3 className="text-xl sm:text-2xl font-extrabold text-white leading-snug max-w-3xl">
                  {topic.title}
                </h3>
                <div className="w-20 h-1 bg-[#B88C3A] rounded-full" />
              </div>

              <div className="mt-6 pt-4 border-t border-slate-700/60 flex flex-wrap items-end justify-between gap-4">
                <div>
                  <div className="text-sm font-bold text-white">Candidata: Júlia Celestino Luçardo</div>
                  <div className="text-xs text-cyan-200/80 mt-0.5">
                    Tecnóloga em Saneamento Ambiental · Me. em Ciências Ambientais · Doutoranda PPG MACSA/UFPel
                  </div>
                  <div className="text-xs text-amber-300/90 mt-1 font-medium">
                    Disciplina(s): {topic.disciplina}
                  </div>
                </div>
                <div className="text-right text-[11px] font-mono text-slate-400">
                  <div>Edital nº 21/2026 · 45 min</div>
                  <div>Rio Grande – RS</div>
                </div>
              </div>
            </div>
          ) : (
            <>
              {/* Slide Header */}
              <div className="mb-4 pb-3 border-b border-slate-800 flex items-start justify-between gap-4">
                <div>
                  {slide.section && (
                    <div className="text-[11px] font-mono font-bold uppercase tracking-widest text-teal-400">
                      {slide.section}
                    </div>
                  )}
                  <h3 className="text-lg sm:text-xl font-bold text-white mt-0.5 leading-snug">
                    {slide.title}
                  </h3>
                </div>
                <span className="font-mono text-xs px-2 py-0.5 rounded bg-slate-800/90 text-slate-400 border border-slate-700 shrink-0">
                  {slideIndex + 1} / {totalSlides}
                </span>
              </div>

              {/* Slide Body by Layout Kind */}
              <div className="flex-1">
                {slide.kind === 'objectives' && (
                  <div className="space-y-4">
                    <div className="p-4 rounded-xl bg-[#0F2A44]/80 border border-teal-500/30">
                      <div className="text-[10px] font-mono font-bold uppercase tracking-wider text-amber-300 mb-1">
                        Objetivo Geral
                      </div>
                      <p className="text-sm text-slate-100 leading-relaxed">{slide.general}</p>
                    </div>
                    <div>
                      <div className="text-[10px] font-mono font-bold uppercase tracking-wider text-teal-400 mb-2">
                        Objetivos Específicos
                      </div>
                      <ol className="space-y-2">
                        {slide.specifics?.map((s, idx) => (
                          <li key={idx} className="flex gap-2.5 text-sm text-slate-200">
                            <span className="font-mono text-xs font-bold text-teal-300 bg-teal-500/15 border border-teal-500/30 w-5 h-5 rounded-md flex items-center justify-center shrink-0 mt-0.5">
                              {idx + 1}
                            </span>
                            <span>{s}</span>
                          </li>
                        ))}
                      </ol>
                    </div>
                    {slide.roadmap && (
                      <div className="p-3 rounded-lg bg-teal-950/50 border-l-4 border-teal-400 text-xs text-teal-200 font-medium">
                        <span className="text-[10px] font-mono uppercase tracking-wider text-teal-400 block mb-0.5">
                          Roteiro da Aula (45 min)
                        </span>
                        {slide.roadmap}
                      </div>
                    )}
                  </div>
                )}

                {slide.kind === 'callout_bullets' && (
                  <div className="space-y-4">
                    {slide.callout_text && (
                      <div className="p-3.5 rounded-xl bg-teal-950/40 border-l-4 border-amber-400 border border-slate-700/60">
                        <div className="text-[10px] font-mono font-bold uppercase tracking-wider text-amber-300 mb-1">
                          {slide.callout_label ?? 'Destaque'}
                        </div>
                        <p className="text-sm font-semibold text-white">{slide.callout_text}</p>
                      </div>
                    )}
                    <ul className="space-y-2.5">
                      {slide.bullets?.map((b, idx) => (
                        <li key={idx} className="flex gap-2.5 text-sm leading-relaxed">
                          <span className="w-1.5 h-1.5 rounded-full bg-teal-400 mt-2 shrink-0" />
                          <div>{renderBulletText(b)}</div>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {slide.kind === 'two_cols_contrast' && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-700/80">
                      <div className="text-xs font-bold uppercase tracking-wider text-slate-300 pb-2 mb-2.5 border-b border-slate-700">
                        {slide.left_title}
                      </div>
                      <ul className="space-y-2 text-sm text-slate-300">
                        {slide.left_items?.map((item, idx) => (
                          <li key={idx} className="flex gap-2">
                            <span className="text-slate-500">▸</span>
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div className="p-4 rounded-xl bg-[#0F2A44]/70 border border-teal-500/40">
                      <div className="text-xs font-bold uppercase tracking-wider text-amber-300 pb-2 mb-2.5 border-b border-teal-500/30">
                        {slide.right_title}
                      </div>
                      <ul className="space-y-2 text-sm text-slate-100">
                        {slide.right_items?.map((item, idx) => (
                          <li key={idx} className="flex gap-2">
                            <span className="text-teal-400">▸</span>
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                )}

                {slide.kind === 'horizontal_bands' && (
                  <div className="space-y-2.5">
                    {slide.rows?.map((row, idx) => {
                      const isLast = idx === (slide.rows?.length ?? 0) - 1 && slide.highlight_last;
                      return (
                        <div
                          key={idx}
                          className={`grid grid-cols-1 sm:grid-cols-[200px_1fr] rounded-xl overflow-hidden border ${
                            isLast ? 'border-amber-500/40' : 'border-slate-700/70'
                          }`}
                        >
                          <div
                            className={`px-3.5 py-2.5 text-xs font-bold uppercase tracking-wide flex items-center ${
                              isLast
                                ? 'bg-[#0F2A44] text-amber-300'
                                : 'bg-teal-900/70 text-teal-100'
                            }`}
                          >
                            {row[0]}
                          </div>
                          <div className="px-4 py-2.5 text-sm text-slate-200 bg-slate-900/70 flex items-center">
                            {row[1]}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                {slide.kind === 'bullets_kpi' && (
                  <div className="grid grid-cols-1 lg:grid-cols-[1fr_260px] gap-4">
                    <ul className="space-y-2.5">
                      {slide.bullets?.map((b, idx) => (
                        <li key={idx} className="flex gap-2.5 text-sm leading-relaxed">
                          <span className="w-1.5 h-1.5 rounded-full bg-teal-400 mt-2 shrink-0" />
                          <div>{renderBulletText(b)}</div>
                        </li>
                      ))}
                    </ul>
                    <div className="p-4 rounded-xl bg-gradient-to-b from-teal-950/60 to-slate-900/90 border border-teal-500/30 flex flex-col justify-between">
                      <div>
                        <div className="text-[10px] font-mono uppercase tracking-wider text-teal-400 font-bold">
                          {slide.kpi_label}
                        </div>
                        <div className="text-2xl font-extrabold text-amber-300 font-mono mt-1.5">
                          {slide.kpi_value}
                        </div>
                        {slide.kpi_caption && (
                          <p className="text-xs text-slate-300 mt-2 leading-relaxed">
                            {slide.kpi_caption}
                          </p>
                        )}
                      </div>
                      {slide.kpi_items && slide.kpi_items.length > 0 && (
                        <ul className="mt-3 pt-3 border-t border-slate-700/70 space-y-1.5 text-xs text-slate-300">
                          {slide.kpi_items.map((it, i) => (
                            <li key={i} className="flex gap-1.5">
                              <span className="text-teal-400">•</span>
                              <span>{it}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </div>
                )}

                {slide.kind === 'four_cards_header' && (
                  <div className="space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                      {slide.cards?.map((card, idx) => (
                        <div
                          key={idx}
                          className="rounded-xl overflow-hidden border border-slate-700/80 bg-slate-900/70 flex flex-col"
                        >
                          <div
                            className={`px-3 py-2 text-xs font-bold ${
                              idx === (slide.cards?.length ?? 0) - 1
                                ? 'bg-[#0F2A44] text-amber-300'
                                : 'bg-teal-900/80 text-white'
                            }`}
                          >
                            {card.header}
                          </div>
                          <ul className="p-3 space-y-1.5 text-xs text-slate-300 flex-1">
                            {card.items.map((it, i) => (
                              <li key={i} className="flex gap-1.5">
                                <span className="text-teal-400">•</span>
                                <span>{it}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                    {slide.footer_note && (
                      <div className="p-3 rounded-lg bg-slate-900/90 border-l-4 border-amber-400 text-xs font-semibold text-amber-100">
                        {slide.footer_note}
                      </div>
                    )}
                  </div>
                )}

                {slide.kind === 'four_cols' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    {slide.columns?.map((col, idx) => (
                      <div
                        key={idx}
                        className={`p-3.5 rounded-xl border ${
                          col.highlight
                            ? 'bg-[#0F2A44]/85 border-amber-500/40'
                            : 'bg-slate-900/75 border-slate-700/80'
                        }`}
                      >
                        <div
                          className={`text-xs font-bold mb-2 pb-1.5 border-b ${
                            col.highlight
                              ? 'text-amber-300 border-amber-500/30'
                              : 'text-teal-300 border-slate-700'
                          }`}
                        >
                          {col.title}
                        </div>
                        <ul className="space-y-1.5 text-xs text-slate-300">
                          {col.items.map((it, i) => (
                            <li key={i} className="flex gap-1.5">
                              <span className={col.highlight ? 'text-amber-400' : 'text-teal-400'}>
                                •
                              </span>
                              <span>{it}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                )}

                {slide.kind === 'table_slide' && (
                  <div className="space-y-2.5 overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="bg-[#0F2A44] text-teal-200">
                          {slide.headers?.map((h, i) => (
                            <th key={i} className="p-2.5 font-bold border border-slate-700/80">
                              {h}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {slide.rows?.map((r, rIdx) => (
                          <tr
                            key={rIdx}
                            className={rIdx % 2 === 0 ? 'bg-slate-900/70' : 'bg-slate-900/40'}
                          >
                            {r.map((cell, cIdx) => (
                              <td
                                key={cIdx}
                                className={`p-2.5 border border-slate-800 ${
                                  cIdx === 0 ? 'font-semibold text-teal-200' : 'text-slate-300'
                                }`}
                              >
                                {cell}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    {slide.caption && (
                      <p className="text-[11px] italic text-slate-400">{slide.caption}</p>
                    )}
                  </div>
                )}

                {slide.kind === 'case_activity' && (
                  <div className="grid grid-cols-1 lg:grid-cols-[1.25fr_1fr] gap-4">
                    <div className="rounded-xl overflow-hidden border border-teal-500/30 bg-slate-900/75">
                      <div className="px-4 py-2 bg-teal-900/80 text-xs font-bold uppercase tracking-wider text-white">
                        {slide.case_header}
                      </div>
                      <ul className="p-4 space-y-2 text-sm text-slate-200">
                        {slide.case_items?.map((it, i) => (
                          <li key={i} className="flex gap-2">
                            <span className="text-teal-400">▸</span>
                            <span>{it}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div className="rounded-xl overflow-hidden border border-amber-500/30 bg-[#0F2A44]/85 flex flex-col justify-between">
                      <div>
                        <div className="px-4 py-2 bg-[#0A1E33] text-xs font-bold uppercase tracking-wider text-amber-300">
                          {slide.activity_header}
                        </div>
                        <ul className="p-4 space-y-2 text-sm text-slate-100">
                          {slide.activity_items?.map((it, i) => (
                            <li key={i} className="flex gap-2">
                              <span className="text-amber-400">▸</span>
                              <span>{it}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                      {slide.eval_note && (
                        <div className="m-3 p-2.5 rounded-lg bg-teal-950/80 border border-teal-500/30 text-xs text-teal-200">
                          {slide.eval_note}
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {slide.kind === 'refs_closing' && (
                  <div className="space-y-4">
                    <ul className="space-y-1.5 text-xs text-slate-300 leading-relaxed">
                      {slide.refs?.map((ref, idx) => (
                        <li key={idx} className="flex gap-2">
                          <span className="text-teal-400 font-mono">[{idx + 1}]</span>
                          <span>{ref}</span>
                        </li>
                      ))}
                    </ul>
                    {slide.closing_text && (
                      <div className="p-3.5 rounded-xl bg-[#0F2A44] border border-amber-500/40 text-sm font-semibold text-amber-200 text-center">
                        {slide.closing_text}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Slide Footer */}
              <div className="mt-4 pt-2.5 border-t border-slate-800/90 flex items-center justify-between text-[11px] text-slate-500 font-mono">
                <span>IO/FURG · Ponto {String(topic.number).padStart(2, '0')} · {topic.shortTitle}</span>
                <span>{topic.pptxFilename}</span>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Speaker Notes Panel */}
      {showNotes && slide.notes && (
        <div className="p-4 rounded-xl bg-[#11192B] border border-amber-500/25 flex gap-3 items-start">
          <div className="p-2 rounded-lg bg-amber-500/15 text-amber-300 shrink-0">
            <Mic className="w-4 h-4" />
          </div>
          <div>
            <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-amber-300 mb-0.5">
              Roteiro de Fala & Cronometragem (Notas do Apresentador)
            </div>
            <p className="text-sm text-slate-200 leading-relaxed">{slide.notes}</p>
          </div>
        </div>
      )}
    </div>
  );
};
