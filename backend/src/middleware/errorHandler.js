export function notFound(req, res) {
  res.status(404).json({ error: `ไม่พบเส้นทาง ${req.method} ${req.originalUrl}` })
}

export function errorHandler(error, req, res, next) {
  console.error(error)
  const detail = process.env.NODE_ENV === 'production' ? '' : `: ${error.message}`
  res.status(500).json({ error: `เกิดข้อผิดพลาดภายในเซิร์ฟเวอร์${detail}` })
}