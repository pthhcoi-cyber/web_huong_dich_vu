package vn.edu.soa.model;

public class ServiceEvaluation {
    private String chucNang;
    private String hopDong;
    private String lienThong;
    private String baoMat;
    private String chatLuong;
    private String baoTri;

    public ServiceEvaluation() {
    }

    public ServiceEvaluation(
            String chucNang,
            String hopDong,
            String lienThong,
            String baoMat,
            String chatLuong,
            String baoTri) {
        this.chucNang = chucNang;
        this.hopDong = hopDong;
        this.lienThong = lienThong;
        this.baoMat = baoMat;
        this.chatLuong = chatLuong;
        this.baoTri = baoTri;
    }

    public ServiceEvaluation copy() {
        return new ServiceEvaluation(chucNang, hopDong, lienThong, baoMat, chatLuong, baoTri);
    }

    public String getChucNang() {
        return chucNang;
    }

    public void setChucNang(String chucNang) {
        this.chucNang = chucNang;
    }

    public String getHopDong() {
        return hopDong;
    }

    public void setHopDong(String hopDong) {
        this.hopDong = hopDong;
    }

    public String getLienThong() {
        return lienThong;
    }

    public void setLienThong(String lienThong) {
        this.lienThong = lienThong;
    }

    public String getBaoMat() {
        return baoMat;
    }

    public void setBaoMat(String baoMat) {
        this.baoMat = baoMat;
    }

    public String getChatLuong() {
        return chatLuong;
    }

    public void setChatLuong(String chatLuong) {
        this.chatLuong = chatLuong;
    }

    public String getBaoTri() {
        return baoTri;
    }

    public void setBaoTri(String baoTri) {
        this.baoTri = baoTri;
    }
}
