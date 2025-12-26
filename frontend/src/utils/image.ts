// frontend/src/utils/image.ts
/**
 * 获取完整的图片URL
 * @param url 图片URL（可能是相对路径或完整URL）
 * @returns 完整的图片URL
 */
export const getFullImageUrl = (url: string | undefined): string => {
  if (!url) {
    return 'https://cube.elemecdn.com/3/7c/3ea6beec64369c2642b92c6726f1epng.png' // 默认头像
  }
  
  // 如果已经是完整URL，直接返回
  if (url.startsWith('http://') || url.startsWith('https://')) {
    return url
  }
  
  // 如果是相对路径，添加基础URL
  const baseUrl = 'http://localhost:3000'
  
  // 确保路径以 / 开头
  let path = url
  if (!path.startsWith('/')) {
    path = `/${path}`
  }
  
  // 如果已经是/uploads开头，直接拼接
  if (path.startsWith('/uploads/')) {
    return baseUrl + path
  }
  
  // 否则添加/uploads前缀（如果路径不是以uploads开头）
  if (!path.includes('uploads')) {
    return baseUrl + '/uploads' + path
  }
  
  // 如果路径包含uploads但不是以/uploads开头
  return baseUrl + path
}

/**
 * 获取头像URL（专门处理头像）
 * @param avatarPath 头像路径
 * @returns 完整的头像URL
 */
export const getAvatarUrl = (avatarPath: string | undefined): string => {
  return getFullImageUrl(avatarPath)
}

/**
 * 获取Logo URL（专门处理Logo）
 * @param logoPath Logo路径
 * @returns 完整的Logo URL
 */
export const getLogoUrl = (logoPath: string | undefined): string => {
  return getFullImageUrl(logoPath)
}

/**
 * 获取简历URL（专门处理简历文件）
 * @param resumePath 简历路径
 * @returns 完整的简历URL
 */
export const getResumeUrl = (resumePath: string | undefined): string => {
  return getFullImageUrl(resumePath)
}

/**
 * 检查图片是否存在
 * @param url 图片URL
 * @returns Promise<boolean>
 */
export const checkImageExists = (url: string): Promise<boolean> => {
  return new Promise((resolve) => {
    if (!url) {
      resolve(false)
      return
    }
    
    const img = new Image()
    img.onload = () => resolve(true)
    img.onerror = () => resolve(false)
    img.src = url
  })
}

/**
 * 获取文件名称从URL
 * @param url 文件URL
 * @returns 文件名称
 */
export const getFileNameFromUrl = (url: string): string => {
  if (!url) return '未命名文件'
  
  try {
    const urlObj = new URL(url)
    const pathname = decodeURIComponent(urlObj.pathname)
    const filename = pathname.split('/').pop() || '未命名文件'
    
    // 去掉时间戳和随机字符串
    let cleanName = filename
      .replace(/^(avatar|logo|resume)_\w+_\d+_\w+\./, '')
      .replace(/\.[^/.]+$/, '')
    
    if (!cleanName || cleanName === 'avatar' || cleanName === 'logo' || cleanName === 'resume') {
      cleanName = filename.replace(/\.[^/.]+$/, '') || '文件'
    }
    
    return cleanName
  } catch {
    // 如果不是有效的URL，尝试直接处理
    const filename = url.split('/').pop() || '未命名文件'
    return filename.replace(/\.[^/.]+$/, '') || '文件'
  }
}