export const EMAIL_SUBJECT_MAX_LENGTH = 100

const CONTROL_CHARACTERS = /[\r\n\t\0\v\f]/

/*
  The API enforces these on email templates but answers a 500 rather than a
  422 when they fail, so the same checks run before the request leaves.
*/
export function assertEmailTemplateSubject(subject: string, preview?: string): void {
  if (CONTROL_CHARACTERS.test(subject)) {
    throw new Error("subject cannot contain line breaks or tabs")
  }
  if (subject.length > EMAIL_SUBJECT_MAX_LENGTH) {
    throw new Error(`subject is ${subject.length} characters; the API allows at most ${EMAIL_SUBJECT_MAX_LENGTH}`)
  }
  if (preview !== undefined && CONTROL_CHARACTERS.test(preview)) {
    throw new Error("preview cannot contain line breaks or tabs")
  }
}
