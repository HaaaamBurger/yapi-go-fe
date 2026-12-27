"use client";

import type {
  ChatMessage,
  Group,
  Lesson,
  LessonFeedback,
  Student,
  TeacherState,
} from "../teacher-store";
import { setStudentLinkToken } from "../teacher-store";
import { backendRequest } from "./backend-client";
import { BACKEND_PATHS } from "./backend-config";
import type { StudentResponse } from "./backend-types";
import { omit, put, remove, writer } from "./writer";

type Note = NonNullable<LessonFeedback["studentNotes"]>[number] & { lessonId: string };

const notesOf = (state: TeacherState): Note[] =>
  state.feedback.flatMap((item) =>
    (item.studentNotes ?? []).map((note) => ({ ...note, lessonId: item.lessonId })),
  );

/** What the backend stores for a group; the invite code is its own and never sent. */
export const groupBody = (item: Omit<Group, "id" | "inviteCode"> & Partial<Pick<Group, "id" | "inviteCode">>) => ({
  name: item.name,
  studentCount: item.studentCount,
  avatar: item.avatar ?? null,
  data: omit(item, "id", "inviteCode"),
});

export const studentBody = (item: Omit<Student, "id"> & { id?: string }) => ({
  groupId: item.groupId,
  name: item.name,
  avatar: item.avatar ?? null,
  joinedAt: item.joinedAt,
});

export const lessonBody = (item: Omit<Lesson, "id"> & { id?: string }) => ({
  groupId: item.groupId,
  createdAt: item.createdAt,
  data: omit(item, "id", "groupId", "createdAt"),
});

export const chatMessageBody = (item: Omit<ChatMessage, "id"> & { id?: string }) => ({
  studentId: item.studentId,
  author: item.from,
  text: item.text,
  sentAt: item.sentAt,
  readAt: item.readAt ?? null,
});

/** A renewed personal link comes back from the backend and is put into the screen state. */
const saveStudent = async (item: Student) => {
  const saved = await backendRequest<StudentResponse>(
    BACKEND_PATHS.student(item.id),
    "PUT",
    studentBody(item),
  );
  if (saved.linkToken !== item.linkToken) setStudentLinkToken(item.id, saved.linkToken);
};

export const groupWriter = writer<Group>({
  items: (state) => state.groups,
  key: (item) => item.id,
  save: (item) => put(BACKEND_PATHS.group(item.id), groupBody(item)),
  remove: (item) => remove(BACKEND_PATHS.group(item.id)),
});

export const studentWriter = writer<Student>({
  items: (state) => state.students,
  key: (item) => item.id,
  save: saveStudent,
  remove: (item) => remove(BACKEND_PATHS.student(item.id)),
});

export const lessonWriter = writer<Lesson>({
  items: (state) => state.lessons,
  key: (item) => item.id,
  save: (item) => put(BACKEND_PATHS.lesson(item.id), lessonBody(item)),
  remove: (item) => remove(BACKEND_PATHS.lesson(item.id)),
});

export const feedbackWriter = writer<LessonFeedback>({
  items: (state) => state.feedback,
  key: (item) => item.lessonId,
  save: (item) =>
    put(BACKEND_PATHS.lessonFeedback(item.lessonId), {
      createdAt: item.createdAt,
      data: omit(item, "lessonId", "groupId", "createdAt", "studentNotes"),
    }),
  remove: (item) => remove(BACKEND_PATHS.lessonFeedback(item.lessonId)),
});

export const noteWriter = writer<Note>({
  items: notesOf,
  key: (item) => `${item.lessonId}:${item.studentId}`,
  save: (item) =>
    put(BACKEND_PATHS.lessonNote(item.lessonId, item.studentId), {
      text: item.text,
      scores: item.scores ?? {},
      absence: item.absence ?? null,
    }),
  remove: (item) => remove(BACKEND_PATHS.lessonNote(item.lessonId, item.studentId)),
});

export const chatMessageWriter = writer<ChatMessage>({
  items: (state) => state.messages ?? [],
  key: (item) => item.id,
  save: (item) => put(BACKEND_PATHS.chatMessage(item.id), chatMessageBody(item)),
  remove: (item) => remove(BACKEND_PATHS.chatMessage(item.id)),
});

/** A child changes only their own hero picture. */
export const saveOwnAvatar = (avatar: Student["avatar"]) =>
  put(BACKEND_PATHS.myAvatar, { avatar });
