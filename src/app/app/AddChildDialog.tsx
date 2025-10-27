'use client';

import type { ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { z } from "zod";

import { cn } from "@/lib/utils";
import { createChildAction } from "./actions";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button, type ButtonProps } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

const formSchema = z.object({
  name: z.string().min(1, "Name is required").max(100),
  date_of_birth: z
    .string()
    .max(10)
    .optional()
    .transform((value) => (value?.trim() ? value : undefined)),
  notes: z
    .string()
    .max(1000, "Notes must be 1000 characters or less")
    .optional()
    .transform((value) => (value?.trim() ? value : undefined)),
});

type FormValues = z.infer<typeof formSchema>;

type AddChildDialogProps = {
  trigger?: ReactNode;
  triggerClassName?: string;
  triggerVariant?: ButtonProps["variant"];
  triggerSize?: ButtonProps["size"];
};

export function AddChildDialog({
  trigger,
  triggerClassName,
  triggerVariant = "default",
  triggerSize = "default",
}: AddChildDialogProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      date_of_birth: undefined,
      notes: undefined,
    },
  });

  const handleOpenChange = (nextOpen: boolean) => {
    if (!isPending) {
      setOpen(nextOpen);
    }
  };

  const onSubmit = (values: FormValues) => {
    startTransition(async () => {
      const result = await createChildAction({
        name: values.name,
        date_of_birth: values.date_of_birth,
        notes: values.notes,
      });

      if (!result.success) {
        const errors = result.error;

        if (errors?.form?.length) {
          toast.error(errors.form.join(", "));
        } else if (errors) {
          Object.entries(errors).forEach(([field, fieldErrors]) => {
            if (field === "form") return;
            const message = fieldErrors?.[0];
            if (message) {
              form.setError(field as keyof FormValues, {
                message,
              });
            }
          });
        } else {
          toast.error("Unable to create child. Please try again.");
        }
        return;
      }

      toast.success("Child added successfully.");
      form.reset();
      setOpen(false);
      if (result.child?.id) {
        router.push(`/app/child/${result.child.id}`);
      }
    });
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        {trigger ?? (
          <Button
            className={cn("gap-2", triggerClassName)}
            variant={triggerVariant}
            size={triggerSize}
          >
            Add child
          </Button>
        )}
      </DialogTrigger>

      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add a child</DialogTitle>
          <DialogDescription>
            Enter the child&apos;s details to start tracking their daily activities.
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="space-y-4"
          >
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Name</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Charlie"
                      autoComplete="name"
                      disabled={isPending}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="date_of_birth"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Date of birth</FormLabel>
                  <FormControl>
                    <Input
                      type="date"
                      disabled={isPending}
                      value={field.value ?? ""}
                      onChange={(event) => field.onChange(event.target.value)}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="notes"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Notes</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Allergies, routines, or any extra details."
                      disabled={isPending}
                      className="min-h-24"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <DialogFooter>
              <Button
                type="button"
                variant="ghost"
                onClick={() => handleOpenChange(false)}
                disabled={isPending}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isPending}>
                {isPending ? "Saving..." : "Save child"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
