"use client";

import { notFound, useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { CHRISTMAS_TOPIC, christmasLessonContent } from "@/lib/catalog/christmas-lesson";
import {
  addGroup,
  addLesson,
  updateLesson,
  useIsClient,
  useTeacherState,
  type Group,
  type Lesson,
  type NewLesson,
} from "@/lib/teacher-store";

const DEMO_GROUP_NAME = "Демо: Christmas";
const DEMO_TOPIC = CHRISTMAS_TOPIC;

const demoLesson = (groupId: string): NewLesson => ({ ...christmasLessonContent(groupId), date: "2026-12-18" });

const demoHomework = (groupId: string): NewLesson => ({
  groupId,
  kind: "homework",
  unitId: null,
  topic: DEMO_TOPIC,
  words: ["star — зірка", "present — подарунок"],
  gameIds: ["quiz"],
  dueDate: "2026-12-22",
  note: "Draw your Christmas tree and write 3 sentences.",
});

const findOrCreateDemoGroup = async (groups: Group[]) =>
  groups.find((item) => item.name === DEMO_GROUP_NAME) ??
  addGroup({
    name: DEMO_GROUP_NAME,
    studentCount: 2,
    worldId: "blocks",
    bookId: "go-getter-3",
    currentLevel: "A1",
    targetLevel: "A2",
  });

/** Creates (or refreshes) the demo group, lesson and homework and returns the lesson's class-screen path. */
const openDemoLesson = async (groups: Group[], lessons: Lesson[]) => {
  const group = await findOrCreateDemoGroup(groups);
  const existing = lessons.find(
    (item) => item.groupId === group.id && item.kind === "lesson" && item.topic.startsWith("Christmas"),
  );
  // An older demo lesson gets the newest demo content (e.g. the song).
  if (existing) updateLesson(existing.id, demoLesson(group.id));
  const lesson = existing ?? (await addLesson(demoLesson(group.id)));

  if (!lessons.some((item) => item.groupId === group.id && item.kind === "homework")) {
    await addLesson(demoHomework(group.id));
  }

  return `/present/${group.id}/${lesson.id}`;
};

/**
 * Dev only: puts a ready Christmas lesson into the teacher's own browser (once) and opens it on the class screen,
 * so the slides can be checked without building a lesson by hand.
 */
const DemoLessonOpener = () => {
  const router = useRouter();
  const isClient = useIsClient();
  const { groups, lessons } = useTeacherState();
  // React runs effects twice in development: the demo must be added once.
  const isStarted = useRef(false);

  useEffect(() => {
    if (!isClient || isStarted.current) return;
    isStarted.current = true;
    void openDemoLesson(groups, lessons)
      .then((href) => router.replace(href))
      .catch(() => undefined);
    // Runs once the browser state is in: the store changes it makes must not run it again.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isClient]);

  return <p className="p-10 text-center text-xl text-ink-muted">Готую демо-урок…</p>;
};

const DemoPresentPage = () => {
  if (process.env.NODE_ENV === "production") notFound();
  return <DemoLessonOpener />;
};

export default DemoPresentPage;
