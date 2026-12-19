export default function validateExpenseForm(form) {
  const errors = {};
  if (!form.title.trim()) errors.title = 'Enter a title';
  else if (form.title.length > 100) errors.title = 'Title must be 100 characters or fewer';
  if (!form.amount || Number(form.amount) <= 0) errors.amount = 'Enter an amount greater than 0';
  if (!form.date) errors.date = 'Pick a date';
  return errors;
}
