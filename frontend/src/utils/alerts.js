import Swal from "sweetalert2";
import "animate.css";

// Base alert configuration matching the website theme
const baseConfig = {
  customClass: {
    popup: "animate__animated animate__zoomIn",
  },
  background: "#fff",
  color: "#333",
};

export const showAlert = (options) => {
  return Swal.fire({
    position: "top-end",
    toast: true,
    showConfirmButton: false,
    timer: 3000,
    timerProgressBar: true,
    ...baseConfig,
    ...options,
  });
};

export const showSuccess = (message, options = {}) => {
  return Swal.fire({
    title: "تمت العملية بنجاح!",
    text: message || "تم تنفيذ العملية بنجاح",
    icon: "success",
    confirmButtonColor: "#28a745",
    confirmButtonText: "ممتاز",
    timer: 2000,
    timerProgressBar: true,
    ...baseConfig,
    customClass: {
      popup: "animate__animated animate__fadeInDown",
    },
    ...options,
  });
};

export const showError = (message, options = {}) => {
  return Swal.fire({
    title: "خطأ في الاتصال!",
    text: message || "حدث خطأ في الاتصال بالخادم، يرجى المحاولة لاحقاً",
    icon: "error",
    confirmButtonColor: "#dc3545",
    confirmButtonText: "حسناً",
    ...baseConfig,
    customClass: {
      popup: "animate__animated animate__shakeX",
    },
    ...options,
  });
};

export const showConfirm = (options) => {
  return Swal.fire({
    icon: "warning",
    showCancelButton: true,
    confirmButtonText: "نعم",
    cancelButtonText: "إلغاء",
    confirmButtonColor: "#3085d6",
    cancelButtonColor: "#d33",
    ...baseConfig,
    ...options,
  });
};

// Notification-specific alerts
export const showDeleteConfirm = (itemName = "العنصر") => {
  return Swal.fire({
    title: `حذف ${itemName}`,
    text: `هل أنت متأكد من حذف هذا ${itemName}؟`,
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "#d33",
    cancelButtonColor: "#3085d6",
    confirmButtonText: "نعم، احذفه!",
    cancelButtonText: "إلغاء",
    ...baseConfig,
  });
};

export const showMarkAllReadConfirm = () => {
  return Swal.fire({
    title: "تحديد الكل كمقروء",
    text: "هل تريد تحديد جميع الإشعارات كمقروءة؟",
    icon: "question",
    showCancelButton: true,
    confirmButtonColor: "#28a745",
    cancelButtonColor: "#6c757d",
    confirmButtonText: "نعم، حدد الكل",
    cancelButtonText: "إلغاء",
    ...baseConfig,
  });
};

export const showDeleteSuccess = (itemName = "العنصر") => {
  return showSuccess(`تم حذف ${itemName} بنجاح`);
};

export const showUpdateSuccess = (message = "تم التحديث بنجاح") => {
  return showSuccess(message);
};
