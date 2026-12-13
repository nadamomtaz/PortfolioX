import { useState } from "react";

// بيحفظ الكلام اللي المستخدم كتبه ولسه ما بعتوش، على المتصفح ده ولكل مستخدم لوحده
function storageKey(name) {
  try {
    const user = JSON.parse(localStorage.getItem("user") || "null");
    return `draft:${user?.id || "anon"}:${name}`;
  } catch {
    return `draft:anon:${name}`;
  }
}

export default function useDraft(name, initial) {
  const key = storageKey(name);
  const [value, setValue] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(key)) ?? initial;
    } catch {
      return initial;
    }
  });

  // بنكتب في نفس اللحظة: لو الفورم اتقفل بعدها على طول المسودة برضه تتمسح
  const update = (next) => {
    setValue(next);
    try {
      localStorage.setItem(key, JSON.stringify(next));
    } catch {
      // التخزين مقفول أو مليان: نكمل من غير حفظ
    }
  };

  return [value, update];
}
