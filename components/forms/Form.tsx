'use client';

import { createContext, useContext } from 'react';
import { FieldValues, FormProvider, UseFormReturn } from 'react-hook-form';

interface FormContextValue<T extends FieldValues = FieldValues> {
  form: UseFormReturn<T>;
}

const FormContext = createContext<FormContextValue | null>(null);

export function useFormContext<T extends FieldValues = FieldValues>() {
  const context = useContext(FormContext);
  if (!context) {
    throw new Error('useFormContext must be used within a Form component');
  }
  return context as FormContextValue<T>;
}

interface FormProps<T extends FieldValues> extends React.FormHTMLAttributes<HTMLFormElement> {
  form: UseFormReturn<T>;
  children: React.ReactNode;
}

export function Form<T extends FieldValues>({ form, children, ...props }: FormProps<T>) {
  return (
    <FormProvider {...form}>
      <FormContext.Provider value={{ form }}>
        <form {...props}>{children}</form>
      </FormContext.Provider>
    </FormProvider>
  );
}
