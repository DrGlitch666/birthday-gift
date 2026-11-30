把照片放在这个文件夹里，例如 1.jpg / 2.jpg / us-01.webp

然后到 assets/js/config.js 里给 photos 填 src：
  { src: "assets/img/photos/1.jpg", caption: "第一次一起看海" }

建议：
- 长边 1200px 左右，JPEG 质量 80 或 WebP，单张 150~300KB
- 文件名用英文/数字，避免中文和空格（部署后不容易出问题）
- 注意方向：手机竖拍的照片如果显示方向不对，先另存一次再上传
- 6~9 张观感最好，页面上是 2 列（手机）/ 3 列（宽屏）的网格
