using Poo_HMS.Domain.Entities;

namespace Poo_HMS.Application.Chat.Services;

// Kiến thức dinh dưỡng cơ bản theo bệnh lý/dị ứng để trợ lý AI trả lời phù hợp với hồ sơ người dùng.
internal static class HealthNutritionGuidance
{
    internal sealed record DiseaseGuidance(
        string[] Keywords,
        string Advice,
        Func<Food, decimal> Score);

    internal static readonly DiseaseGuidance[] Diseases =
    [
        new(["tieu duong", "dai thao duong", "duong huyet"],
            "Ưu tiên nhiều chất xơ, protein vừa đủ, hạn chế carb/tinh bột tinh chế và đồ ngọt; chia nhỏ bữa ăn.",
            food => (food.Fiber ?? 0) * 3 - food.Carb),
        new(["huyet ap", "tim mach", "tang huyet"],
            "Ưu tiên nhiều chất xơ, magie, canxi; hạn chế chất béo, món chiên và ăn mặn.",
            food => (food.Fiber ?? 0) * 2 + (food.Magnesium ?? 0) / 20 - food.Fat),
        new(["mo mau", "cholesterol"],
            "Ưu tiên chất xơ, cá và rau; hạn chế chất béo bão hòa, nội tạng, đồ chiên rán.",
            food => (food.Fiber ?? 0) * 3 - food.Fat * 2),
        new(["gut"],
            "Hạn chế nguyên liệu nhiều purin (nội tạng, hải sản, thịt đỏ, bia rượu); uống đủ nước, ưu tiên rau, ngũ cốc.",
            food => -food.Protein),
        new(["than"],
            "Kiểm soát lượng protein, hạn chế đồ mặn, thực phẩm nhiều kali/phốt pho theo chỉ định bác sĩ.",
            food => -food.Protein),
        new(["thieu mau"],
            "Ưu tiên thực phẩm giàu sắt kết hợp vitamin C để hấp thu tốt hơn.",
            food => (food.Iron ?? 0) * 3 + (food.VitaminC ?? 0) / 10),
        new(["loang xuong", "xuong khop"],
            "Ưu tiên canxi, vitamin D, magie và protein đủ.",
            food => (food.Calcium ?? 0) / 50 + (food.VitaminD ?? 0) + (food.Magnesium ?? 0) / 30),
        new(["beo phi", "thua can", "tang can"],
            "Ưu tiên món ít calo nhưng nhiều chất xơ và protein để no lâu; hạn chế đồ ngọt, chiên.",
            food => (food.Fiber ?? 0) * 2 + food.Protein / 5 - food.Calories / 50),
        new(["da day", "trao nguoc", "viem loet"],
            "Ưu tiên món mềm, dễ tiêu, ít cay, ít chua, ít dầu mỡ; chia nhỏ bữa.",
            food => -food.Fat - (food.CookingTime ?? 0) / 20m)
    ];

    // Từ khóa dị ứng thường gặp và các nguyên liệu liên quan.
    private static readonly Dictionary<string, string[]> AllergenAliases = new()
    {
        ["hai san"] = ["tom", "cua", "ghe", "muc", "ca hoi", "ca basa", "ca thu", "ca ngu", "ca loc", "ca tra", "ngheu", "so diep", "hen", "oc"],
        ["tom"] = ["tom"],
        ["sua"] = ["sua", "pho mai", "kem tuoi", "yogurt", "sua chua"],
        ["trung"] = ["trung"],
        ["dau phong"] = ["dau phong", "lac"],
        ["lac"] = ["dau phong", "lac"],
        ["dau nanh"] = ["dau nanh", "dau phu", "tau hu", "dau hu"],
        ["gluten"] = ["bot mi", "lua mi", "banh mi", "bun mi"],
        ["hat"] = ["hat dieu", "hanh nhan", "oc cho"]
    };

    internal static IEnumerable<string> ExpandAllergen(string normalizedAllergy)
    {
        yield return normalizedAllergy;
        foreach (var (key, aliases) in AllergenAliases)
        {
            if (normalizedAllergy.Contains(key, StringComparison.Ordinal))
            {
                foreach (var alias in aliases)
                {
                    yield return alias;
                }
            }
        }
    }

    internal static DiseaseGuidance? FindDisease(string normalizedDisease) =>
        Diseases.FirstOrDefault(item => item.Keywords.Any(normalizedDisease.Contains));
}
