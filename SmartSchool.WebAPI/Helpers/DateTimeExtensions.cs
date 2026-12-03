using System;

namespace SmartSchool.WebAPI.Helpers
{
    public static class DateTimeExtensions
    {
        public static int GetCurrentAge(this DateTime dateTime)
        {
            if (dateTime == DateTime.MinValue || dateTime > DateTime.Today)
                return 0;

            var currentDate = DateTime.Today;
            int age = currentDate.Year - dateTime.Year;

            if (dateTime > currentDate.AddYears(-age))
                age--;

            return age;
        }
    }
}
