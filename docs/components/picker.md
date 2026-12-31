# Picker

```tsx
import { useState } from "react";
import { Picker } from "@liusize1993/apple-design-ios";
export default () => {
  const [value, setValue] = useState("b");
  return (
    <Picker
      value={value}
      onChange={setValue}
      options={[
        { value: "a", label: "Label" },
        { value: "b", label: "Label" },
        { value: "c", label: "Label" },
        { value: "d", label: "Label" },
        { value: "e", label: "Label" },
      ]}
    />
  );
};
```

## API

| 属性 | 必填 | 类型 |
|---|---|---|
