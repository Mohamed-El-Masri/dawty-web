"use client";

import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Eye, EyeOff, GripVertical } from "lucide-react";
import { SectionKey } from "@/types";
import { useLang } from "@/components/ui/LanguageProvider";

const LABELS: Record<SectionKey, { ar: string; en: string }> = {
  hero: { ar: "الواجهة الرئيسية والعد التنازلي", en: "Hero & Countdown" },
  details: { ar: "تفاصيل الموعد والمكان", en: "Date & Venue Details" },
  ceremony: { ar: "كرت تذكير المناسبة والتوقيت", en: "Event Timing Highlight Card" },
  rsvp: { ar: "نموذج تأكيد الحضور والاعتذار", en: "RSVP Form" },
  wishes: { ar: "دفتر التهاني والكلمات", en: "Wishes & Guestbook" },
};

function SortableItem({
  id,
  label,
  isHidden,
  onToggle,
}: {
  id: SectionKey;
  label: string;
  isHidden: boolean;
  onToggle: () => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id });
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`flex items-center justify-between rounded-xl border border-slate-700 bg-slate-900 px-3 py-2.5 text-xs ${isHidden ? "opacity-50" : "text-slate-100"}`}
    >
      <div {...attributes} {...listeners} className="flex flex-1 cursor-grab items-center gap-2 active:cursor-grabbing">
        <GripVertical className="h-4 w-4 text-amber-400" />
        <span>{label}</span>
      </div>
      {id !== "hero" && (
        <button
          type="button"
          onClick={onToggle}
          aria-label="Toggle section visibility"
          className="rounded-lg border border-slate-700 p-1.5 text-slate-300 hover:border-amber-400 hover:text-amber-300"
        >
          {isHidden ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
        </button>
      )}
    </div>
  );
}

export function SortableSections({
  sections,
  hiddenSections,
  onChange,
  onToggleHidden,
}: {
  sections: SectionKey[];
  hiddenSections: SectionKey[];
  onChange: (next: SectionKey[]) => void;
  onToggleHidden: (key: SectionKey) => void;
}) {
  const { lang } = useLang();
  const sensors = useSensors(useSensor(PointerSensor));

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      const oldIndex = sections.indexOf(active.id as SectionKey);
      const newIndex = sections.indexOf(over.id as SectionKey);
      onChange(arrayMove(sections, oldIndex, newIndex));
    }
  };

  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
      <SortableContext items={sections} strategy={verticalListSortingStrategy}>
        <div className="space-y-2">
          {sections.map((s) => (
            <SortableItem
              key={s}
              id={s}
              label={LABELS[s][lang]}
              isHidden={hiddenSections.includes(s)}
              onToggle={() => onToggleHidden(s)}
            />
          ))}
        </div>
      </SortableContext>
    </DndContext>
  );
}
