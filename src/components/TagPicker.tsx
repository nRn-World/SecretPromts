import React from 'react';
import { CANONICAL_TAGS } from '../data/taxonomy';

interface TagPickerProps {
  selectedTags: string[];
  onChange: (tags: string[]) => void;
  maxTags?: number;
  label: string;
}

export const TagPicker: React.FC<TagPickerProps> = ({
  selectedTags,
  onChange,
  maxTags = 6,
  label,
}) => {
  const toggleTag = (tag: string) => {
    if (selectedTags.includes(tag)) {
      onChange(selectedTags.filter((t) => t !== tag));
    } else if (selectedTags.length < maxTags) {
      onChange([...selectedTags, tag]);
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-1.5">
        <label className="block text-xs font-bold text-zinc-300 uppercase">
          {label}
        </label>
        <span className="text-[11px] text-zinc-500 font-medium">
          {selectedTags.length}/{maxTags}
        </span>
      </div>
      <div className="flex flex-wrap gap-1.5 p-3 rounded-xl bg-zinc-950 border border-zinc-800 max-h-36 overflow-y-auto">
        {CANONICAL_TAGS.map((tag) => {
          const active = selectedTags.includes(tag);
          const disabled = !active && selectedTags.length >= maxTags;
          return (
            <button
              key={tag}
              type="button"
              onClick={() => toggleTag(tag)}
              disabled={disabled}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-all ${
                active
                  ? 'bg-purple-600/30 border-purple-400/60 text-white'
                  : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-white hover:border-zinc-700 disabled:opacity-40'
              }`}
            >
              #{tag}
            </button>
          );
        })}
      </div>
    </div>
  );
};
