export const getDate = (date) => {
  if (!(date instanceof Date)) {
    date = new Date(date);
  }
  return date;
};
export const toISODayString = (date) => {
  let day = getDate(date);
  let str = day.toISOString();
  let index = str.indexOf("T");
  if (index) {
    return str.substring(0, index)
  }
  index = str.indexOf(" ");
  if (index) {
    return str.substring(0, index)
  }
  return str;
};
export const getLastDayOfMonth = (date) => {
  return new Date(getNextMonth(date) - 86400000);
};
export const getNextMonth = (date) => {
  date = getDate(date);
  const year = date.getFullYear();
  const month = date.getMonth() + 1;
  return new Date(year, month, 1);
};
export const getPeriod = (periodStart, periodEnd) => {
  let start = toISODayString(periodStart);
  let end = toISODayString(periodEnd);
  return start + ' ~ ' + end+" UTC+0";
};
export const getEnPeriod = (date) => {
  if (null == date) {
    return '';
  }
  date = getDate(date);
  let lastDay = getLastDayOfMonth(date);
  return getEnMonthDay(date) + ' - ' + getEnYearMonthDay(lastDay);
};
export const getEnMonthDay = (date) => {
  date = getDate(date);
  let lastDay = getLastDayOfMonth(date);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
};

export const getEnYearMonthDay = (date) => {
  date = getDate(date);

  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};
export const getUrlParams = () => {

  let params = window.location.hash || window.location.search;
  let index = params.indexOf('?');
  if (index < 0) {
    // history.push('/');
    return null;
  }
  return params.substring(index + 1);
};
export const strJoin = (array, str) => {

  if ( typeof array=== 'string'){
    return array;
  }
  let rest = '';
  array.forEach(val => {
    if (!(rest === '')) {
      rest += str;
    }
    rest += val;

  });
  return rest;
};
