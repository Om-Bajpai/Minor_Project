import java.util.Scanner;

public class UserRepositoryDemo {

    private String email;
    private String phone;

    public void inputData() {

        Scanner sc = new Scanner(System.in);

        System.out.print("Enter Email: ");
        email = sc.nextLine();

        System.out.print("Enter Phone: ");
        phone = sc.nextLine();
    }

    public void displayData() {

        System.out.println("\n===== User Details =====");
        System.out.println("Email : " + email);
        System.out.println("Phone : " + phone);
    }

    public static void main(String[] args) {

        UserRepositoryDemo user = new UserRepositoryDemo();

        user.inputData();
        user.displayData();
    }
}