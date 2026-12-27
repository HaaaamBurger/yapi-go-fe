"use client";

import type {
  ChatMessage,
  Group,
  LegendaryAward,
  Lesson,
  LessonCompletion,
  OwnBook,
  PhotoSubmission,
  Student,
  WordPractice,
} from "../teacher-store";
import { backendRequest } from "./backend-client";
import { BACKEND_PATHS } from "./backend-config";
import type {
  BookResponse,
  ChatMessageResponse,
  CompletionResponse,
  GroupResponse,
  LegendaryResponse,
  LessonResponse,
  PhotoSubmissionResponse,
  PracticeResponse,
  StudentResponse,
} from "./backend-types";
import { chatMessageBody, groupBody, lessonBody, studentBody } from "./classroom-writers";
import { bookBody } from "./content-writers";
import {
  completionBody,
  legendaryBody,
  photoSubmissionBody,
  practiceBody,
} from "./progress-writers";
import {
  toBook,
  toChatMessage,
  toCompletion,
  toGroup,
  toLegendary,
  toLesson,
  toPhotoSubmission,
  toPractice,
  toStudent,
} from "./state-loader";

/*
  New rows are created on the backend, which gives each one its id (and a group its invite code).
  Each function sends the row without an id and returns it as the backend saved it.
*/

const post = <T>(path: string, body: unknown) => backendRequest<T>(path, "POST", body);

export type NewGroupRow = Omit<Group, "id" | "inviteCode">;

export const createGroupRow = async (group: NewGroupRow) =>
  toGroup(await post<GroupResponse>(BACKEND_PATHS.groups, groupBody(group)));

export const createStudentRow = async (student: Omit<Student, "id" | "linkToken">) =>
  toStudent(await post<StudentResponse>(BACKEND_PATHS.students, studentBody(student)));

export const createLessonRow = async (lesson: Omit<Lesson, "id">) =>
  toLesson(await post<LessonResponse>(BACKEND_PATHS.lessons, lessonBody(lesson)));

/** A message with an author the screens don't know never comes back, so the sent one is kept. */
export const createChatMessageRow = async (message: Omit<ChatMessage, "id">) => {
  const saved = await post<ChatMessageResponse>(BACKEND_PATHS.messages, chatMessageBody(message));
  return toChatMessage(saved)[0] ?? { ...message, id: saved.id };
};

export const createBookRow = async (book: Omit<OwnBook, "id">) =>
  toBook(await post<BookResponse>(BACKEND_PATHS.books, bookBody(book)));

export const createCompletionRow = async (completion: Omit<LessonCompletion, "id">) =>
  toCompletion(await post<CompletionResponse>(BACKEND_PATHS.completions, completionBody(completion)));

export const createPracticeRow = async (practice: Omit<WordPractice, "id">) =>
  toPractice(await post<PracticeResponse>(BACKEND_PATHS.practices, practiceBody(practice)));

export const createLegendaryRow = async (award: Omit<LegendaryAward, "id">) =>
  toLegendary(await post<LegendaryResponse>(BACKEND_PATHS.legendaries, legendaryBody(award)));

export const createPhotoSubmissionRow = async (submission: Omit<PhotoSubmission, "id">) =>
  toPhotoSubmission(
    await post<PhotoSubmissionResponse>(
      BACKEND_PATHS.photoSubmissions,
      photoSubmissionBody(submission),
    ),
  );
