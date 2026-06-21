"use client";

import React, { useMemo, useState, useRef, useEffect } from "react";
import { Clock } from "lucide-react";
import { ComboBox, Input, Popover, ListBox, ListBoxItem, Button } from "react-aria-components";
import { cx } from "@/utils/cx";

interface TimePickerProps {
  value: string;
  onChange: (time: string) => void;
  disabled?: boolean;
  className?: string;
}

export function TimePicker({ value, onChange, disabled, className }: TimePickerProps) {
  // Generate options from 00:00 to 23:45 every 15 minutes, standard Google Calendar style
  const timeOptions = useMemo(() => {
    const opts = [];
    for (let h = 0; h < 24; h++) {
      for (let m = 0; m < 60; m += 15) { // 15-minute intervals typical of Google Calendar
        const hrStr = h.toString().padStart(2, "0");
        const minStr = m.toString().padStart(2, "0");
        opts.push({ id: `${hrStr}:${minStr}`, label: `${hrStr}:${minStr}` });
      }
    }
    return opts;
  }, []);

  const [inputValue, setInputValue] = useState(value);
  const triggerRef = useRef<HTMLDivElement>(null);
  const [triggerWidth, setTriggerWidth] = useState<number | undefined>(undefined);

  // Sync internal input value with external value prop
  useEffect(() => {
    setInputValue(value || "");
  }, [value]);

  const handleInputChange = (val: string) => {
    setInputValue(val);
  };

  const handleBlur = () => {
    let raw = inputValue.replace(/[^0-9]/g, "");
    if (!raw) {
      setInputValue("");
      onChange("");
      return;
    }

    if (raw.length === 1) raw = "0" + raw + "00";
    if (raw.length === 2) raw = raw + "00";
    if (raw.length === 3) raw = raw.slice(0, 2) + "0" + raw.slice(2, 3);
    if (raw.length > 4) raw = raw.slice(0, 4);

    let h = parseInt(raw.slice(0, 2));
    let m = parseInt(raw.slice(2, 4));

    if (isNaN(h)) h = 0;
    if (isNaN(m)) m = 0;

    if (h > 23) h = 23;
    if (m > 59) m = 59;

    const validTime = `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`;
    setInputValue(validTime);
    onChange(validTime);
  };

  const handleSelectionChange = (key: any) => {
    if (key) {
      setInputValue(key.toString());
      onChange(key.toString());
    }
  };

  const handleOpenChange = (isOpen: boolean) => {
    if (isOpen) {
      // Capture accurate width directly from the DOM right before opening
      if (triggerRef.current) {
        setTriggerWidth(triggerRef.current.offsetWidth);
      }
      
      // Auto-scroll hack to guarantee Google Calendar behavior
      if (inputValue) {
        setTimeout(() => {
          const el = document.querySelector(`[data-key="${inputValue}"]`);
          if (el) {
            el.scrollIntoView({ block: "center" });
          }
        }, 30); // 30ms enables RAC array DOM paint
      }
    }
  };

  return (
    <ComboBox
      inputValue={inputValue}
      selectedKey={timeOptions.some(t => t.id === inputValue) ? inputValue : null}
      onInputChange={handleInputChange}
      onSelectionChange={handleSelectionChange}
      onOpenChange={handleOpenChange}
      isDisabled={disabled}
      menuTrigger="focus"
      items={timeOptions}
      allowsCustomValue 
      onBlur={handleBlur}
      className={cx("flex flex-col w-full relative group", className)}
    >
      <div 
        ref={triggerRef}
        className={cx(
          "flex items-center w-full h-[42px] px-3 gap-2 overflow-hidden",
          "bg-white dark:bg-[#111827] border border-[#D1D5DB] dark:border-[#4B5563]",
          "rounded-lg shadow-sm text-left text-[14px] font-medium transition-all focus-within:ring-2 focus-within:ring-[#7F56D9] focus-within:border-transparent",
          disabled && "opacity-80 bg-[#F9FAFB] dark:bg-[#111827] border-transparent pointer-events-none"
        )}
      >
        <Clock className="w-[18px] h-[18px] text-[#6B7280] shrink-0" />
        <Input 
           placeholder="08:00"
           onFocus={(e) => e.target.select()}
           className="flex-1 bg-transparent border-none outline-none text-[#111827] dark:text-[#F9FAFB] placeholder:text-[#9CA3AF] w-full"
        />
        <Button className="hidden" />
      </div>

      <Popover 
        placement="bottom"
        offset={2}
        style={{ width: triggerWidth ? `${triggerWidth}px` : "100%" }}
        className={({ isEntering, isExiting }) => cx(
          "bg-white dark:bg-[#111827] border border-[#E5E7EB] dark:border-[#374151] rounded-lg shadow-xl z-[100] p-1 outline-none block overflow-hidden",
          isEntering && "animate-in fade-in zoom-in-95 duration-100 ease-out",
          isExiting && "animate-out fade-out zoom-out-95 duration-100 ease-in"
        )}
      >
        <ListBox 
           items={timeOptions}
           style={{ maxHeight: "172px" }}
           className="flex flex-col gap-0.5 outline-none overflow-y-auto scrollbar-thin scrollbar-thumb-[#D1D5DB] dark:scrollbar-thumb-[#4B5563] scrollbar-thumb-rounded-full"
        >
          {item => (
            <ListBoxItem
              id={item.id}
              textValue={item.label}
              className={({ isFocused, isSelected }) => cx(
                "px-3 py-2 text-[14px] font-medium rounded-md cursor-pointer outline-none transition-colors",
                isSelected || inputValue === item.id ? "bg-[#F9F5FF] text-[#7F56D9] dark:bg-[#7F56D9]/10" : "",
                isFocused && !isSelected ? "bg-[#F3F4F6] text-[#111827] dark:bg-[#374151] dark:text-white" : "",
                !isSelected && !isFocused && inputValue !== item.id ? "text-[#374151] dark:text-[#D1D5DB]" : ""
              )}
            >
              {item.label}
            </ListBoxItem>
          )}
        </ListBox>
      </Popover>
    </ComboBox>
  );
}
