# Form Components - Claude Code Instructions

This file provides guidance to Claude Code when working with forms in this repository.

## Overview

This directory contains a unified form component system built on top of `react-hook-form` and `zod`. All new forms should use these components instead of manually creating form fields.

## Quick Reference

### Always Use Form Components
When creating or modifying forms, import from `@/components/forms`:

```tsx
import {
  Form,
  FormInput,
  FormTextarea,
  FormTagInput,
  FormStarRating,
  FormProjectSelect,
  FormCheckboxList,
} from '@/components/forms';
```

### Standard Pattern
```tsx
const form = useForm<FormData>({
  resolver: zodResolver(schema),
  defaultValues: { /* ... */ },
});

<Form form={form} onSubmit={form.handleSubmit(onSubmit)}>
  <FormInput name="name" label="Name" required />
  <FormTextarea name="description" label="Description" />
  <FormStarRating name="rating" label="Rating" required />
  <Button type="submit">Submit</Button>
</Form>
```

## Component Patterns

### Simple Field
```tsx
<FormInput
  name="fieldName"
  label="Field Label"
  required
  placeholder="Enter value..."
/>
```

### Controlled Component (Tag Input, Star Rating, etc.)
```tsx
<FormTagInput
  name="tags"
  label="Tags"
  existingTags={existingTags}
/>
```

No need for `watch()` or `setValue()` - the components handle this internally.

### Checkbox List
```tsx
<FormCheckboxList
  name="selectedIds"
  label="Select Items"
  options={items.map(item => ({
    id: item.id,
    label: item.name,
  }))}
  showCount
/>
```

## Common Mistakes to Avoid

### DON'T: Use old pattern
```tsx
// ❌ DON'T DO THIS
const { register, formState: { errors } } = useForm(...);

<div className="space-y-2">
  <Label htmlFor="name">Name</Label>
  <Input {...register('name')} />
  <FormFieldError error={errors.name} />
</div>
```

### DO: Use form components
```tsx
// ✅ DO THIS
<FormInput name="name" label="Name" required />
```

### DON'T: Manual watch/setValue for controlled components
```tsx
// ❌ DON'T DO THIS
const tags = watch('tags');
<TagInput
  tags={tags}
  onTagsChange={(newTags) => setValue('tags', newTags)}
/>
```

### DO: Use FormTagInput
```tsx
// ✅ DO THIS
<FormTagInput
  name="tags"
  existingTags={existingTags}
/>
```

## Dialog Pattern

Standard pattern for dialog forms with ScrollArea:

```tsx
<DialogContent className="max-h-[90vh] flex flex-col">
  <DialogHeader>
    <DialogTitle>Title</DialogTitle>
  </DialogHeader>

  <Form form={form} onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col flex-1 overflow-hidden">
    <ScrollArea className="flex-1 overflow-y-auto pr-2">
      <div className="space-y-4 py-4">
        {/* Form fields here */}
      </div>
    </ScrollArea>

    <DialogFooter className="mt-4">
      <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
        Cancel
      </Button>
      <Button type="submit">Submit</Button>
    </DialogFooter>
  </Form>
</DialogContent>
```

## Migration Guidelines

When refactoring an existing form dialog:

1. Replace imports:
   ```tsx
   // Remove these
   import { Input } from '@/components/ui/input';
   import { Textarea } from '@/components/ui/textarea';
   import { Label } from '@/components/ui/label';
   import { FormFieldError } from './form-field-error';

   // Add this
   import { Form, FormInput, FormTextarea, ... } from '@/components/forms';
   ```

2. Simplify form hook:
   ```tsx
   // Before
   const { register, handleSubmit, formState: { errors }, watch, setValue } = useForm(...);

   // After
   const form = useForm(...);
   ```

3. Remove watch/setValue calls for controlled components

4. Replace field blocks with form components

5. Test thoroughly

## Examples

See these files for reference:
- `/components/template-dialog.tsx` - Fully migrated example
- `/components/forms/QUICK_START.md` - Quick reference
- `/components/forms/README.md` - Full documentation
- `/components/forms/COMPARISON.md` - Before/after examples

## Adding New Field Types

If you need a new field type not listed here:

1. Create `/components/forms/FormYourField.tsx`
2. Follow the Controller pattern (see existing components)
3. Export from `/components/forms/index.ts`
4. Update this documentation

Template:
```tsx
'use client';

import { YourComponent } from '@/components/your-component';
import { useFormContext } from './Form';
import { FormField } from './FormField';
import { Controller } from 'react-hook-form';

interface FormYourFieldProps {
  name: string;
  label?: string;
  required?: boolean;
  // Your custom props
}

export function FormYourField({ name, label, required = false, /* custom props */ }: FormYourFieldProps) {
  const { form } = useFormContext();

  return (
    <FormField name={name} label={label} required={required}>
      <Controller
        name={name}
        control={form.control}
        render={({ field }) => (
          <YourComponent
            value={field.value}
            onChange={field.onChange}
            // Other props
          />
        )}
      />
    </FormField>
  );
}
```

## Benefits

- **70-80% less boilerplate code**
- **Automatic error handling and display**
- **Consistent UI across all forms**
- **Type-safe with full TypeScript support**
- **Easier to maintain and modify**

## When NOT to Use

These components are optimized for standard form dialogs. Consider alternatives for:
- Very complex forms with dynamic validation rules
- Forms that need direct DOM access
- Legacy code that's working fine (unless actively refactoring)

## Questions?

- Check `/components/forms/README.md` for detailed documentation
- See `/FORM_COMPONENTS_GUIDE.md` for implementation details
- Look at `/components/template-dialog.tsx` for a working example
