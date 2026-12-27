"use client";

import { useRouter } from "next/navigation";
import { useRef } from "react";
import { addGroup } from "@/lib/teacher-store";
import { GroupForm } from "../_components/group-form";

const NewGroupPage = () => {
  const router = useRouter();
  // The backend creates the group: a second click while it does must not create another one.
  const isCreating = useRef(false);

  return (
    <GroupForm
      title="Нова група"
      description="Після створення ви отримаєте посилання для учнів."
      back={{ href: "/teacher", label: "Головна" }}
      submitLabel="Створити групу"
      onSubmit={(values) => {
        if (isCreating.current) return;
        isCreating.current = true;
        addGroup(values)
          .then((group) => router.push(`/teacher/groups/${group.id}`))
          .catch(() => {
            isCreating.current = false;
          });
      }}
    />
  );
};

export default NewGroupPage;
