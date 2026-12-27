/**
 * Tarayıcı eklentisiyle uygulamadan dışarıya veya dışarıdan içeriye veri aktarımı
 * güvenlik gereği tamamen devre dışı bırakılmıştır.
 */
export async function sendToEokul<T>(_extensionId: string, _message: unknown): Promise<T> {
  void _extensionId;
  void _message;
  throw new Error("Tarayıcı eklentisiyle veri aktarımı devre dışı bırakılmıştır.");
}
