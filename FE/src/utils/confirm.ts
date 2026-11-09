import Swal from 'sweetalert2';

export async function confirmAction(message: string): Promise<boolean> {
  const result = await Swal.fire({
    title: 'Xác nhận',
    text: message,
    icon: 'warning',
    showCancelButton: true,
    confirmButtonText: 'Có',
    cancelButtonText: 'Không',
    confirmButtonColor: '#15803d',
    cancelButtonColor: '#64748b',
    reverseButtons: true,
    focusCancel: true,
    didOpen: (popup) => {
      const content = popup.querySelector<HTMLElement>('.swal2-html-container');
      if (content) content.style.whiteSpace = 'pre-line';
    },
  });

  return result.isConfirmed;
}
