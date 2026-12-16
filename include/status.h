#ifndef status_h
#define status_h

enum class Status {
    Ready,
    NotReady
};

void setStatus(Status &ref_status, Status status) {
    ref_status = status;
}

#endif // status_h