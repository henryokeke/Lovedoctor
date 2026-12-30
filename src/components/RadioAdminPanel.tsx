import React, { useEffect, useRef, useState } from 'react';
import { Plus, Trash2, Upload } from 'lucide-react';
import {
  RadioProgramme,
  RadioScheduleItem,
  RadioSettings,
} from '../types';
import {
  createRadioProgrammeInCloud,
  deleteRadioProgrammeInCloud,
  saveRadioSettingsToCloud,
  updateRadioProgrammeInCloud,
} from '../services/firestoreService';
import { compressImageFile, formatShortDate } from '../utils/storage';
import { uploadMediaFileToStorage } from '../services/storageService';
import { VideoUploadField } from './VideoUploadField';

interface RadioAdminPanelProps {
  currentUserUid: string;
  radioSettings: RadioSettings;
  programmes: RadioProgramme[];
  onSettingsUpdated: (settings: RadioSettings) => void;
  onProgrammesUpdated: (items: RadioProgramme[]) => void;
  onNotice: (kind: 'success' | 'error', text: string) => void;
}

export const RadioAdminPanel: React.FC<RadioAdminPanelProps> = ({
  currentUserUid,
  radioSettings,
  programmes,
  onSettingsUpdated,
  onProgrammesUpdated,
  onNotice,
}) => {
  const [settingsDraft, setSettingsDraft] = useState<RadioSettings>(radioSettings);
  const [topicsText, setTopicsText] = useState((radioSettings.topics ?? []).join('\n'));
  const [savingSettings, setSavingSettings] = useState(false);

  // Programme item CRUD
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<Omit<RadioProgramme, 'id'>>({
    title: '',
    description: '',
    topic: '',
    broadcastDate: new Date().toISOString().slice(0, 10),
    imageUrl: '',
    audioUrl: '',
    videoUrl: '',
    isArchive: false,
    published: true,
  });
  const [savingItem, setSavingItem] = useState(false);
  const [uploadingAudio, setUploadingAudio] = useState(false);
  const [audioProgress, setAudioProgress] = useState(0);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const audioInputRef = useRef<HTMLInputElement>(null);

  const handleAudioUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingAudio(true);
    setAudioProgress(0);
    try {
      const url = await uploadMediaFileToStorage(file, 'radio', 'audio', setAudioProgress);
      setForm((prev) => ({ ...prev, audioUrl: url }));
      onNotice('success', `Audio "${file.name}" uploaded successfully.`);
    } catch (err) {
      onNotice(
        'error',
        err instanceof Error ? err.message : 'Unable to upload audio file.'
      );
    } finally {
      setUploadingAudio(false);
      e.target.value = '';
    }
  };

  useEffect(() => {
    setSettingsDraft(radioSettings);
    setTopicsText((radioSettings.topics ?? []).join('\n'));
  }, [radioSettings]);

  const addScheduleRow = () => {
    const next: RadioScheduleItem = {
      id: `sch-${Date.now()}`,
      day: '',
      time: '',
      note: 'Regular Programme',
    };
    setSettingsDraft((prev) => ({
      ...prev,
      schedule: [...prev.schedule, next],
    }));
  };

  const updateScheduleRow = (id: string, patch: Partial<RadioScheduleItem>) => {
    setSettingsDraft((prev) => ({
      ...prev,
      schedule: prev.schedule.map((row) =>
        row.id === id ? { ...row, ...patch } : row
      ),
    }));
  };

  const removeScheduleRow = (id: string) => {
    setSettingsDraft((prev) => ({
      ...prev,
      schedule: prev.schedule.filter((row) => row.id !== id),
    }));
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    try {
      const topics = topicsText
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean)
        .slice(0, 15);
      const saved = await saveRadioSettingsToCloud(
        { ...settingsDraft, topics },
        currentUserUid
      );
      onSettingsUpdated(saved);
      onNotice('success', 'Radio station settings and schedule published live.');
    } catch (err) {
      onNotice(
        'error',
        err instanceof Error ? err.message : 'Unable to save radio settings.'
      );
    } finally {
      setSavingSettings(false);
    }
  };

  const resetForm = () => {
    setEditingId(null);
    setForm({
      title: '',
      description: '',
      topic: '',
      broadcastDate: new Date().toISOString().slice(0, 10),
      imageUrl: '',
      audioUrl: '',
      videoUrl: '',
      isArchive: false,
      published: true,
    });
  };

  const startEdit = (item: RadioProgramme) => {
    setEditingId(item.id);
    setForm({
      title: item.title,
      description: item.description,
      topic: item.topic,
      broadcastDate: item.broadcastDate,
      imageUrl: item.imageUrl,
      audioUrl: item.audioUrl,
      videoUrl: item.videoUrl,
      isArchive: item.isArchive,
      published: item.published,
    });
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await compressImageFile(file, 720, 0.72);
      setForm((prev) => ({ ...prev, imageUrl: dataUrl }));
    } catch (err) {
      onNotice(
        'error',
        err instanceof Error ? err.message : 'Unable to process programme photograph.'
      );
    } finally {
      e.target.value = '';
    }
  };

  const handleSaveItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.title.trim().length < 2 || form.description.trim().length < 2) {
      onNotice('error', 'Please enter both a programme title and description.');
      return;
    }
    setSavingItem(true);
    try {
      if (editingId) {
        const updated = await updateRadioProgrammeInCloud({
          id: editingId,
          ...form,
        });
        onProgrammesUpdated(
          programmes.map((row) => (row.id === updated.id ? updated : row))
        );
        onNotice('success', 'Radio programme highlight updated.');
      } else {
        const created = await createRadioProgrammeInCloud(form, currentUserUid);
        onProgrammesUpdated([created, ...programmes]);
        onNotice('success', 'Radio programme highlight added.');
      }
      resetForm();
    } catch (err) {
      onNotice(
        'error',
        err instanceof Error ? err.message : 'Could not save programme highlight.'
      );
    } finally {
      setSavingItem(false);
    }
  };

  const handleTogglePublish = async (item: RadioProgramme) => {
    try {
      const updated = await updateRadioProgrammeInCloud({
        ...item,
        published: !item.published,
      });
      onProgrammesUpdated(
        programmes.map((row) => (row.id === updated.id ? updated : row))
      );
      onNotice(
        'success',
        updated.published ? 'Highlight published live.' : 'Highlight unpublished (draft).'
      );
    } catch (err) {
      onNotice(
        'error',
        err instanceof Error ? err.message : 'Could not update publish status.'
      );
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteRadioProgrammeInCloud(id);
      onProgrammesUpdated(programmes.filter((row) => row.id !== id));
      if (editingId === id) resetForm();
      setConfirmDeleteId(null);
      onNotice('success', 'Programme highlight deleted.');
    } catch (err) {
      onNotice(
        'error',
        err instanceof Error ? err.message : 'Could not delete programme highlight.'
      );
    }
  };

  return (
    <div className="space-y-12">
      {/* Station & Broadcaster Settings Form */}
      <form
        onSubmit={handleSaveSettings}
        className="bg-white border border-[#EDE4E5] p-6 space-y-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#EDE4E5]">
          <div>
            <h2 className="font-serif text-3xl text-[#171414]">
              Radio Station &amp; Schedule
            </h2>
            <p className="text-xs text-[#5C5454] mt-1">
              Update ODENIGBO 99.1 FM details, programme days, broadcaster bio, and optional
              live-stream link.
            </p>
          </div>
          <button
            type="submit"
            disabled={savingSettings}
            className="px-6 py-2.5 text-sm font-medium bg-[#C81E2B] text-white hover:bg-[#A61621] disabled:opacity-60 cursor-pointer"
          >
            {savingSettings ? 'Saving...' : 'Save Broadcast Settings'}
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-medium text-[#171414] mb-1.5">
              Station name
            </label>
            <input
              type="text"
              required
              maxLength={160}
              value={settingsDraft.stationName}
              onChange={(e) =>
                setSettingsDraft((prev) => ({ ...prev, stationName: e.target.value }))
              }
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#EDE4E5]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#171414] mb-1.5">
              Frequency
            </label>
            <input
              type="text"
              maxLength={60}
              value={settingsDraft.frequency}
              onChange={(e) =>
                setSettingsDraft((prev) => ({ ...prev, frequency: e.target.value }))
              }
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#EDE4E5]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#171414] mb-1.5">
              Location / City
            </label>
            <input
              type="text"
              maxLength={120}
              value={settingsDraft.location}
              onChange={(e) =>
                setSettingsDraft((prev) => ({ ...prev, location: e.target.value }))
              }
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#EDE4E5]"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-[#171414] mb-1.5">
            On-Air Subtitle
          </label>
          <input
            type="text"
            maxLength={240}
            value={settingsDraft.subtitle}
            onChange={(e) =>
              setSettingsDraft((prev) => ({ ...prev, subtitle: e.target.value }))
            }
            className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#EDE4E5]"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-[#171414] mb-1.5">
            Broadcaster Biography / Introduction
          </label>
          <textarea
            rows={4}
            maxLength={4000}
            value={settingsDraft.broadcasterBio}
            onChange={(e) =>
              setSettingsDraft((prev) => ({ ...prev, broadcasterBio: e.target.value }))
            }
            className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#EDE4E5]"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-[#171414] mb-1.5">
            Live-Stream / Listening Link (optional — leave blank if unavailable)
          </label>
          <input
            type="url"
            maxLength={1000}
            value={settingsDraft.liveStreamUrl}
            onChange={(e) =>
              setSettingsDraft((prev) => ({ ...prev, liveStreamUrl: e.target.value }))
            }
            placeholder="https://... (only added when a real station stream URL is supplied)"
            className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#EDE4E5]"
          />
        </div>

        {/* Schedule Editor */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <label className="text-xs font-medium text-[#171414]">
              Regular Programme Days &amp; Times
            </label>
            <button
              type="button"
              onClick={addScheduleRow}
              className="inline-flex items-center gap-1 text-xs font-medium text-[#C81E2B] hover:text-[#A61621] cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add day</span>
            </button>
          </div>
          {settingsDraft.schedule.map((slot) => (
            <div key={slot.id} className="grid grid-cols-1 sm:grid-cols-12 gap-3">
              <input
                type="text"
                value={slot.day}
                onChange={(e) => updateScheduleRow(slot.id, { day: e.target.value })}
                placeholder="e.g. Wednesdays"
                className="sm:col-span-5 px-3 py-2 text-sm bg-white border border-[#EDE4E5]"
              />
              <input
                type="text"
                value={slot.time}
                onChange={(e) => updateScheduleRow(slot.id, { time: e.target.value })}
                placeholder="e.g. 8:30 PM"
                className="sm:col-span-4 px-3 py-2 text-sm bg-white border border-[#EDE4E5]"
              />
              <div className="sm:col-span-3 flex gap-2">
                <input
                  type="text"
                  value={slot.note ?? ''}
                  onChange={(e) => updateScheduleRow(slot.id, { note: e.target.value })}
                  placeholder="Note"
                  className="flex-1 px-3 py-2 text-sm bg-white border border-[#EDE4E5]"
                />
                <button
                  type="button"
                  aria-label="Remove schedule day"
                  onClick={() => removeScheduleRow(slot.id)}
                  className="px-2.5 border border-[#EDE4E5] text-[#9F1239] hover:bg-[#FEF2F2] cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        <div>
          <label className="block text-xs font-medium text-[#171414] mb-1.5">
            Discussion Topics (one per line)
          </label>
          <textarea
            rows={4}
            value={topicsText}
            onChange={(e) => setTopicsText(e.target.value)}
            className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#EDE4E5]"
          />
        </div>
      </form>

      {/* Programme Highlights & Recordings CRUD */}
      <div className="space-y-6">
        <form
          onSubmit={handleSaveItem}
          className="bg-white border border-[#EDE4E5] p-6 space-y-5"
        >
          <div className="flex items-center justify-between pb-3 border-b border-[#EDE4E5]">
            <h2 className="font-serif text-2xl text-[#171414]">
              {editingId ? 'Edit Programme Highlight' : 'Add Programme Highlight / Recording'}
            </h2>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="text-xs text-[#5C5454] underline cursor-pointer"
              >
                Cancel edit
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <input
              type="text"
              required
              maxLength={180}
              value={form.title}
              onChange={(e) => setForm((prev) => ({ ...prev, title: e.target.value }))}
              placeholder="Programme / Episode title *"
              className="md:col-span-2 px-3.5 py-2.5 text-sm bg-white border border-[#EDE4E5]"
            />
            <input
              type="date"
              value={form.broadcastDate}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, broadcastDate: e.target.value }))
              }
              className="px-3.5 py-2.5 text-sm bg-white border border-[#EDE4E5]"
            />
          </div>

          <input
            type="text"
            maxLength={160}
            value={form.topic}
            onChange={(e) => setForm((prev) => ({ ...prev, topic: e.target.value }))}
            placeholder="Discussion topic (e.g. Igbo culture, Relationships, Current Affairs)"
            className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#EDE4E5]"
          />

          <textarea
            rows={4}
            required
            maxLength={4000}
            value={form.description}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, description: e.target.value }))
            }
            placeholder="Programme description and key discussion highlights *"
            className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#EDE4E5]"
          />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs text-[#5C5454] mb-1">
                Programme Photo (upload or URL)
              </label>
              <div className="flex gap-2">
                <input
                  type="url"
                  value={form.imageUrl.startsWith('data:') ? '' : form.imageUrl}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, imageUrl: e.target.value }))
                  }
                  placeholder="https://..."
                  className="flex-1 min-w-0 px-3 py-2 text-sm bg-white border border-[#EDE4E5]"
                />
                <input
                  ref={imageInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => imageInputRef.current?.click()}
                  className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium border border-[#EDE4E5] bg-[#FDF5F6] hover:bg-[#FDF1F2] shrink-0 cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>Upload</span>
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs text-[#5C5454] mb-1">
                Audio Recording (upload or link)
              </label>
              <div className="flex gap-2">
                <input
                  type="url"
                  maxLength={1000}
                  disabled={uploadingAudio}
                  value={form.audioUrl}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, audioUrl: e.target.value }))
                  }
                  placeholder="https://..."
                  className="flex-1 min-w-0 px-3 py-2 text-sm bg-white border border-[#EDE4E5]"
                />
                <input
                  ref={audioInputRef}
                  type="file"
                  accept="audio/mpeg,audio/mp4,audio/wav,audio/ogg,audio/*"
                  onChange={handleAudioUpload}
                  className="hidden"
                />
                <button
                  type="button"
                  disabled={uploadingAudio}
                  onClick={() => audioInputRef.current?.click()}
                  className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium border border-[#EDE4E5] bg-[#FDF5F6] hover:bg-[#FDF1F2] shrink-0 disabled:opacity-60 cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>{uploadingAudio ? `${audioProgress}%` : 'Upload'}</span>
                </button>
              </div>
            </div>

            <div className="md:col-span-3">
              <VideoUploadField
                label="Programme Video (upload from device or paste link, optional)"
                folder="radio"
                value={form.videoUrl}
                onChange={(nextUrl) =>
                  setForm((prev) => ({ ...prev, videoUrl: nextUrl }))
                }
                onNotice={onNotice}
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
            <div className="flex flex-wrap items-center gap-5 text-xs text-[#171414]">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.published}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, published: e.target.checked }))
                  }
                  className="accent-[#C81E2B]"
                />
                <span>Published (visible on website)</span>
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.isArchive}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, isArchive: e.target.checked }))
                  }
                  className="accent-[#C81E2B]"
                />
                <span>Place in Past Programmes Archive</span>
              </label>
            </div>

            <button
              type="submit"
              disabled={savingItem}
              className="px-6 py-2.5 text-sm font-medium bg-[#C81E2B] text-white hover:bg-[#A61621] disabled:opacity-60 cursor-pointer"
            >
              {savingItem
                ? 'Saving...'
                : editingId
                  ? 'Update Programme'
                  : 'Save Programme'}
            </button>
          </div>
        </form>

        {/* List of Programme Highlights */}
        <div className="bg-white border border-[#EDE4E5] divide-y divide-[#EDE4E5]">
          {programmes.length === 0 ? (
            <p className="p-6 text-sm text-[#5C5454]">
              No radio programme highlights added yet. Use the form above to add studio photos,
              recordings, or archive entries.
            </p>
          ) : (
            programmes.map((item) => (
              <div
                key={item.id}
                className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div>
                  <p className="text-xs text-[#5C5454] mb-0.5">
                    <span className={item.published ? 'text-[#C81E2B] font-medium' : ''}>
                      {item.published ? 'Published' : 'Unpublished (Draft)'}
                    </span>
                    <span aria-hidden="true"> · </span>
                    <span>{item.isArchive ? 'Archive' : 'Highlight'}</span>
                    {item.broadcastDate && (
                      <>
                        <span aria-hidden="true"> · </span>
                        <span className="tabular-nums">
                          {formatShortDate(item.broadcastDate)}
                        </span>
                      </>
                    )}
                  </p>
                  <h3 className="font-serif text-xl text-[#171414]">{item.title}</h3>
                </div>
                <div className="flex flex-wrap items-center gap-3 shrink-0 text-xs">
                  <button
                    type="button"
                    onClick={() => handleTogglePublish(item)}
                    className="font-medium text-[#C81E2B] hover:text-[#A61621] underline underline-offset-4 cursor-pointer"
                  >
                    {item.published ? 'Unpublish' : 'Publish'}
                  </button>
                  <button
                    type="button"
                    onClick={() => startEdit(item)}
                    className="font-medium text-[#171414] hover:text-[#C81E2B] underline underline-offset-4 cursor-pointer"
                  >
                    Edit
                  </button>
                  {confirmDeleteId === item.id ? (
                    <button
                      type="button"
                      onClick={() => handleDelete(item.id)}
                      className="font-medium text-[#9F1239] underline underline-offset-4 cursor-pointer"
                    >
                      Confirm delete
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(item.id)}
                      className="text-[#8A8080] hover:text-[#9F1239] cursor-pointer"
                    >
                      Delete
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
