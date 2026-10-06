import { readContacts, updateContact } from "@/lib/contacts";
import { delay, sendEmailToContact } from "@/lib/email";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const { ids, delayMs = 2000 } = (await request.json()) as {
    ids?: number[];
    delayMs?: number;
  };

  const contacts = readContacts();
  const targets = ids?.length
    ? contacts.filter((c) => ids.includes(c.id) && c.status === "pending")
    : contacts.filter((c) => c.status === "pending");

  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      const send = (data: object) => {
        controller.enqueue(encoder.encode(`data: ${JSON.stringify(data)}\n\n`));
      };

      send({ type: "start", total: targets.length });

      for (let i = 0; i < targets.length; i++) {
        const contact = targets[i];
        send({ type: "progress", index: i + 1, total: targets.length, contact });

        try {
          await sendEmailToContact(contact);
          const updated = updateContact(contact.id, {
            status: "sent",
            sentAt: new Date().toISOString(),
            errorMessage: undefined,
          });
          send({ type: "sent", contact: updated });
        } catch (err) {
          const message = err instanceof Error ? err.message : "Send failed";
          const updated = updateContact(contact.id, {
            status: "failed",
            errorMessage: message,
          });
          send({ type: "failed", contact: updated, error: message });
        }

        if (i < targets.length - 1) {
          await delay(delayMs);
        }
      }

      send({ type: "done", total: targets.length });
      controller.close();
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    },
  });
}
