export class ErrorMessage {
  show(error: unknown, messageOpt: string): void {
    const err = error as { message?: string | string[] };
    let messageError: string | undefined;
    if (Array.isArray(err.message)) {
      messageError = err.message.join("\n");
    } else {
      messageError = err.message?.toString();
    }
    console.error(error);
    alert(messageError ?? messageOpt);
  }
}
